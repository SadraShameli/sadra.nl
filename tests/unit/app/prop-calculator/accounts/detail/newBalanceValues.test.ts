import { describe, expect, it } from 'vitest';

import {
    type NewBalanceContext,
    newBalanceValuesOf,
    previousValueNoteOf,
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
import { FirmId } from '~/lib/prop-calculator';

import { ACCOUNT_DETAIL_TEXT } from '../../../../../stubs/accountDetailText';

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
    highestIntradayBalanceCents: usdCents(5_360_000),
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
        firmId: FirmId.Lucid,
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
        const { carriedFrom, previous, values } = newBalanceValuesOf(
            CONTEXT,
            TODAY,
        );
        expect(carriedFrom).toBe('2026-12-23');
        expect(previous).toBe(PREVIOUS);
        expect(values).toMatchObject({
            [SnapshotField.AsOf]: TODAY,
            [SnapshotField.Balance]: '',
            [SnapshotField.DashboardFloor]: '',
            [SnapshotField.HighestEodBalance]: '',
            [SnapshotField.HighestIntradayBalance]: '',
            [SnapshotField.LastTradedOn]: '',
            [SnapshotField.PayoutsTaken]: '2',
            [SnapshotField.TradingDays]: '',
        });
    });

    it('shows what the figures that are asked again were on the previous balance', () => {
        const noteOf = (field: SnapshotField) =>
            previousValueNoteOf(ACCOUNT_DETAIL_TEXT, PREVIOUS, field);
        expect(noteOf(SnapshotField.HighestIntradayBalance)).toBe(
            'On 23 Dec 2026 this was $53,600.',
        );
        expect(noteOf(SnapshotField.TradingDays)).toBe(
            'On 23 Dec 2026 this was 41.',
        );
        expect(noteOf(SnapshotField.Balance)).toBeNull();
        expect(
            previousValueNoteOf(
                ACCOUNT_DETAIL_TEXT,
                null,
                SnapshotField.TradingDays,
            ),
        ).toBeNull();
    });

    it.each([
        ['requested and approved after it', '2026-12-24', '2026-12-24'],
        [
            'requested before it and approved after it',
            '2026-12-20',
            '2026-12-24',
        ],
        ['requested after it and not approved yet', '2026-12-24', null],
    ])(
        'leaves the payout figures empty after a payout %s',
        (_name, requestedOn, approvedOn) => {
            const { values } = newBalanceValuesOf(
                {
                    ...CONTEXT,
                    payouts: [
                        {
                            approvedOn,
                            grossCents: usdCents(200_000),
                            requestedOn,
                            status: PayoutStatus.Requested,
                        },
                    ],
                },
                TODAY,
            );
            expect(values[SnapshotField.PayoutsTaken]).toBe('');
            expect(values[SnapshotField.QualifyingDaysSinceLastPayout]).toBe(
                '',
            );
            expect(values[SnapshotField.LastPayoutOn]).toBe('');
        },
    );

    it('keeps the payout figures when the firm takes the money at the request, before the balance', () => {
        const { values } = newBalanceValuesOf(
            {
                ...CONTEXT,
                account: { ...CONTEXT.account, firmId: FirmId.FtmoFutures },
                payouts: [
                    {
                        approvedOn: '2026-12-24',
                        grossCents: usdCents(200_000),
                        requestedOn: '2026-12-20',
                        status: PayoutStatus.Requested,
                    },
                ],
            },
            TODAY,
        );
        expect(values[SnapshotField.PayoutsTaken]).toBe('2');
    });

    it('does not let a denied payout empty the payout figures', () => {
        const { values } = newBalanceValuesOf(
            {
                ...CONTEXT,
                payouts: [
                    {
                        approvedOn: null,
                        grossCents: usdCents(200_000),
                        requestedOn: '2026-12-24',
                        status: PayoutStatus.Denied,
                    },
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
        const { carriedFrom, previous, values } = newBalanceValuesOf(
            {
                ...CONTEXT,
                events: [
                    {
                        createdAt: new Date('2026-12-24T12:00:00Z'),
                        kind,
                        occurredOn: '2026-12-24',
                    },
                ],
            },
            TODAY,
        );
        expect(carriedFrom).toBeNull();
        expect(previous).toBeNull();
        expect(values[SnapshotField.PayoutsTaken]).toBe('');
    });
});
