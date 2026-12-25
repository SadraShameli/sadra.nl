import { describe, expect, it } from 'vitest';

import {
    type NewBalanceContext,
    newBalanceValuesOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/balanceForm';
import {
    AccountEventKind,
    AccountStage,
    DashboardBalanceConvention,
    PayoutStatus,
    SnapshotField,
    SnapshotSource,
    usdCents,
} from '~/lib/prop-accounts';

const PREVIOUS = {
    accountId: 'account-1',
    asOf: '2026-12-23',
    balanceAtLastPayoutCents: usdCents(5_200_000),
    balanceCents: usdCents(5_300_000),
    createdAt: new Date('2026-12-23T12:00:00Z'),
    cumulativePayoutCents: usdCents(200_000),
    cycleBestDayProfitCents: null,
    dashboardFloorCents: usdCents(5_010_000),
    evalBestDayProfitCents: null,
    floorAtLastPayoutCents: null,
    highestEodBalanceCents: usdCents(5_350_000),
    highestIntradayBalanceCents: null,
    id: 'snapshot-1',
    lastPayoutOn: '2026-12-10',
    lastTradedOn: '2026-12-22',
    payoutsTaken: 2,
    qualifyingDaysSinceLastPayout: 3,
    source: SnapshotSource.Manual,
    tradingDays: 41,
    updatedAt: new Date('2026-12-23T12:00:00Z'),
    userId: 'user-1',
} satisfies NewBalanceContext['previous'];

const CONTEXT: NewBalanceContext = {
    account: {
        accountSize: 50_000,
        dashboardConvention: DashboardBalanceConvention.Nominal,
        fundedOn: '2026-09-28',
        liveStartBalanceCents: null,
        purchasedOn: '2026-09-14',
        stage: AccountStage.Funded,
    },
    events: [],
    payouts: [],
    plan: null,
    previous: PREVIOUS,
};

const TODAY = '2026-12-25';

describe('newBalanceValuesOf', () => {
    it('starts with what the previous balance knows, but asks for the balance itself', () => {
        const { carriedFrom, values } = newBalanceValuesOf(CONTEXT, TODAY);
        expect(carriedFrom).toBe('2026-12-23');
        expect(values).toMatchObject({
            [SnapshotField.AsOf]: TODAY,
            [SnapshotField.Balance]: '',
            [SnapshotField.DashboardFloor]: '',
            [SnapshotField.HighestEodBalance]: '53500',
            [SnapshotField.LastTradedOn]: '',
            [SnapshotField.PayoutsTaken]: '2',
            [SnapshotField.TradingDays]: '41',
        });
    });

    it('leaves the payout figures empty after a payout that came later', () => {
        const { values } = newBalanceValuesOf(
            {
                ...CONTEXT,
                payouts: [
                    { requestedOn: '2026-12-24', status: PayoutStatus.Paid },
                ],
            },
            TODAY,
        );
        expect(values[SnapshotField.TradingDays]).toBe('41');
        expect(values[SnapshotField.PayoutsTaken]).toBe('');
        expect(values[SnapshotField.QualifyingDaysSinceLastPayout]).toBe('');
        expect(values[SnapshotField.LastPayoutOn]).toBe('');
    });

    it('does not let a denied payout empty the payout figures', () => {
        const { values } = newBalanceValuesOf(
            {
                ...CONTEXT,
                payouts: [
                    { requestedOn: '2026-12-24', status: PayoutStatus.Denied },
                ],
            },
            TODAY,
        );
        expect(values[SnapshotField.PayoutsTaken]).toBe('2');
    });

    it.each([
        AccountEventKind.EvalPassed,
        AccountEventKind.FundedReset,
        AccountEventKind.MovedLive,
    ])('starts empty after %s, because the account began again', (kind) => {
        const { carriedFrom, values } = newBalanceValuesOf(
            { ...CONTEXT, events: [{ kind, occurredOn: '2026-12-24' }] },
            TODAY,
        );
        expect(carriedFrom).toBeNull();
        expect(values[SnapshotField.HighestEodBalance]).toBe('');
    });
});
