import { describe, expect, it } from 'vitest';

import {
    AccountStage,
    AccountStatus,
    AccountTracking,
    DashboardBalanceConvention,
    PayoutStatus,
    usdCents,
} from '~/lib/prop-accounts/core';
import {
    AccountStateKind,
    type AccountStatePayoutRow,
    accountStatesOf,
    dayLossShareOf,
    PerformanceComparabilityKind,
    performanceSinceSnapshot,
} from '~/lib/prop-accounts/metrics';
import {
    FirmId,
    FtmoFuturesVariant,
    MffuVariant,
    type PlanId,
    serializePlanId,
    TradingPhase,
} from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';

const ACCOUNT_ID = 'account';
const USER_ID = 'user';
const PREVIOUS = '2026-09-21';
const LATEST = '2026-09-22';
const TODAY = '2026-09-24';
const PREVIOUS_BALANCE = 55_000;
const MFF_PRO: PlanId = {
    accountSize: 50_000,
    firm: FirmId.Mffu,
    variant: MffuVariant.Pro,
};
const FTMO_PRO: PlanId = {
    accountSize: 50_000,
    firm: FirmId.FtmoFutures,
    variant: FtmoFuturesVariant.Pro,
};

interface Case {
    readonly latest: number;
    readonly payout: Partial<AccountStatePayoutRow>;
    readonly planId?: PlanId;
}

function figuresOf({ latest, payout, planId = MFF_PRO }: Case) {
    const row: AccountStatePayoutRow = {
        accountId: ACCOUNT_ID,
        approvedOn: null,
        grossCents: usdCents(100_000),
        netCents: usdCents(80_000),
        paidOn: null,
        requestedOn: LATEST,
        status: PayoutStatus.Paid,
        userId: USER_ID,
        ...payout,
    };
    const [entry] = accountStatesOf(USER_ID, TODAY, {
        accounts: [
            {
                accountSize: 50_000,
                archivedAt: null,
                dashboardConvention: DashboardBalanceConvention.Nominal,
                externalFirmId: null,
                firmId: planId.firm,
                firstFundedTradeOn: null,
                fundedOn: null,
                id: ACCOUNT_ID,
                liveStartBalanceCents: null,
                optIns: {},
                planLabel: null,
                planSerial: serializePlanId(planId),
                purchasedOn: '2026-08-01',
                readIssues: [],
                stage: AccountStage.Funded,
                status: AccountStatus.Active,
                tracking: AccountTracking.Modeled,
                userId: USER_ID,
            },
        ],
        events: [],
        liveCushionPercent: DEFAULT_RULEBOOK.live.cushionPercent,
        payouts: [row],
        snapshots: [
            snapshotOf(PREVIOUS, PREVIOUS_BALANCE),
            snapshotOf(LATEST, latest),
        ],
    });
    if (
        entry?.state.kind !== AccountStateKind.Reconstructed ||
        entry.state.previous === null ||
        entry.state.latest.reconstructed.kind !== TradingPhase.Funded
    ) {
        throw new Error('expected two funded reconstructions');
    }
    const performance = performanceSinceSnapshot(
        entry.state.latest.reconstructed,
        LATEST,
        entry.state.previous.reconstructed,
        PREVIOUS,
        [],
        [row],
    );
    if (performance.kind !== PerformanceComparabilityKind.Comparable) {
        throw new Error('expected a comparable pair');
    }
    return {
        dayLosses: dayLossShareOf({
            accounts: [
                {
                    accountId: ACCOUNT_ID,
                    events: [],
                    paidPayouts: [row],
                    personalRulebook: DEFAULT_RULEBOOK,
                    state: entry.state,
                },
            ],
            availableBankrollCents: null,
        }).days,
        latestBalance: entry.state.latest.reconstructed.state.balance,
        profit: performance.profitSinceSnapshot,
    };
}

function snapshotOf(asOf: string, balance: number) {
    return {
        accountId: ACCOUNT_ID,
        asOf,
        balanceAtLastPayoutCents: null,
        balanceCents: usdCents(balance * 100),
        createdAt: new Date(`${asOf}T12:00:00Z`),
        cumulativePayoutCents: null,
        cycleBestDayProfitCents: null,
        dashboardFloorCents: null,
        evalBestDayProfitCents: null,
        floorAtLastPayoutCents: null,
        highestEodBalanceCents: usdCents(5_600_000),
        highestIntradayBalanceCents: null,
        id: `snapshot-${asOf}`,
        lastPayoutOn: null,
        lastTradedOn: null,
        payoutsTaken: 0,
        qualifyingDaysSinceLastPayout: null,
        tradingDays: 5,
        userId: USER_ID,
    };
}

describe('a payout leaves the balance on its approval, or on its request when no approval is recorded', () => {
    it('is no profit when it left before the previous snapshot and was paid after it', () => {
        const { profit } = figuresOf({
            latest: 55_000,
            payout: { paidOn: LATEST, requestedOn: PREVIOUS },
        });
        expect(profit).toBe(0);
    });

    it.each([PayoutStatus.Paid, PayoutStatus.Requested])(
        'is no loss when it left between the snapshots and was not paid by the latest one (%s)',
        (status) => {
            const { dayLosses, latestBalance, profit } = figuresOf({
                latest: 54_000,
                payout: {
                    paidOn: status === PayoutStatus.Paid ? TODAY : null,
                    requestedOn: LATEST,
                    status,
                },
            });
            expect(profit).toBe(0);
            expect(dayLosses).toEqual([]);
            expect(latestBalance).toBe(54_000);
        },
    );

    it.each([PayoutStatus.Paid, PayoutStatus.Requested])(
        'comes off the balance that sizes the advice when it left after the latest snapshot, without a loss between the snapshots (%s)',
        (status) => {
            const { dayLosses, latestBalance, profit } = figuresOf({
                latest: 55_000,
                payout: {
                    paidOn: status === PayoutStatus.Paid ? TODAY : null,
                    requestedOn: TODAY,
                    status,
                },
            });
            expect(latestBalance).toBe(54_000);
            expect(profit).toBe(0);
            expect(dayLosses).toEqual([]);
        },
    );

    it('takes the approval day when one is recorded', () => {
        const { latestBalance, profit } = figuresOf({
            latest: 54_000,
            payout: {
                approvedOn: LATEST,
                paidOn: TODAY,
                requestedOn: PREVIOUS,
            },
        });
        expect(profit).toBe(0);
        expect(latestBalance).toBe(54_000);
    });

    it('leaves an FTMO Futures balance on the request, so an approval after the snapshot takes nothing off again', () => {
        const { latestBalance, profit } = figuresOf({
            latest: 55_000,
            payout: {
                approvedOn: LATEST,
                paidOn: TODAY,
                requestedOn: PREVIOUS,
            },
            planId: FTMO_PRO,
        });
        expect(profit).toBe(0);
        expect(latestBalance).toBe(55_000);
    });

    it('takes nothing off an FTMO Futures balance for a request the latest snapshot already shows', () => {
        const { latestBalance } = figuresOf({
            latest: 54_000,
            payout: {
                approvedOn: TODAY,
                paidOn: TODAY,
                requestedOn: LATEST,
            },
            planId: FTMO_PRO,
        });
        expect(latestBalance).toBe(54_000);
    });

    it.each([PayoutStatus.Cancelled, PayoutStatus.Denied])(
        'never leaves the balance when it is %s',
        (status) => {
            const { latestBalance, profit } = figuresOf({
                latest: 55_000,
                payout: { requestedOn: TODAY, status },
            });
            expect(latestBalance).toBe(55_000);
            expect(profit).toBe(0);
        },
    );
});
