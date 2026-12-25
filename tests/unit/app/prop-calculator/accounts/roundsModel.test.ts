import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
    firmColumnsFromSelectValue,
    nextRoundCardModelOf,
    NextRoundRecommendation,
    nextRoundResultSummaryOf,
    roundNameFor,
    roundsPageModel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rounds/roundsModel';
import { NOT_APPLICABLE } from '~/lib/format';
import {
    AccountEventKind,
    AccountStatus,
    AccountTracking,
    FeeKind,
    firmKeyId,
    FirmKeyKind,
    RoundStatus,
    usdCents,
} from '~/lib/prop-accounts';
import {
    ScaleGateStatus,
    ScaleGateUnmetCondition,
} from '~/lib/prop-accounts/bankroll';
import { dollars, FirmId, fraction } from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK, RebuyLagBasis } from '~/lib/prop-calculator/advisor';
import {
    type BankrollTimelineResult,
    PurchaseCostKind,
    PurchaseLimitKind,
    PurchaseOutlookKind,
    WaitingLimitKind,
} from '~/lib/prop-calculator/portfolioTimeline';

import {
    DUTCH_ROUNDS_TEXT,
    ROUNDS_TEXT,
} from '../../../../stubs/accountPagesText';
import {
    ACCOUNTS_TEXT,
    DUTCH_ACCOUNTS_TEXT,
} from '../../../../stubs/accountsText';
import { ENGINE_TEXT } from '../../../../stubs/engineText';
import {
    account,
    EVAL_PLAN,
    event,
    fee,
    ledger,
    OTHER_FIRM_EVAL_PLAN,
    payout,
    purchased,
    round,
    SAME_FIRM_SECOND_EVAL_PLAN,
} from '../../../lib/prop-accounts/metrics/ledgerFixtures';
import { TEST_ASSUMPTIONS } from '../../../lib/prop-calculator/fixtures/projectionAssumptions';

const TODAY = '2026-09-26';

const THRESHOLDS = {
    minClosedRounds: null,
    minEndedAccounts: null,
    minEvalAttempts: null,
    minFundedAccounts: null,
    minTrades: null,
};

const HOLA = { id: '5d1e2f3a-4b5c-4d6e-8f70-81a2b3c4d5e6', name: 'Hola Prime' };

describe('firmColumnsFromSelectValue', () => {
    it('round-trips a modeled firm value', () => {
        expect(
            firmColumnsFromSelectValue(
                firmKeyId({ firmId: FirmId.Apex, kind: FirmKeyKind.Modeled }),
            ),
        ).toEqual({ externalFirmId: null, firmId: FirmId.Apex });
    });

    it('round-trips an external firm value', () => {
        expect(
            firmColumnsFromSelectValue(
                firmKeyId({
                    externalFirmId: HOLA.id,
                    kind: FirmKeyKind.External,
                }),
            ),
        ).toEqual({ externalFirmId: HOLA.id, firmId: null });
    });

    it('returns null for a value with no separator or an unknown firm id', () => {
        expect(firmColumnsFromSelectValue('not-a-value')).toBeNull();
        expect(
            firmColumnsFromSelectValue('modeled:not-a-real-firm'),
        ).toBeNull();
    });
});

describe('roundsPageModel', () => {
    it('shows a round with its budget, status and member, sorted newest first', () => {
        const openRound = round(
            EVAL_PLAN,
            'Q1 push',
            '2026-06-01',
            RoundStatus.Open,
            { budgetCents: usdCents(100_000) },
        );
        const member = account(EVAL_PLAN, {
            purchasedOn: '2026-06-01',
            roundId: openRound.id,
        });
        const model = roundsPageModel(
            ROUNDS_TEXT,
            ACCOUNTS_TEXT,
            ledger({ accounts: [member], rounds: [openRound] }),
            THRESHOLDS,
            14,
            [],
            TODAY,
        );
        expect(model.rounds).toHaveLength(1);
        const [row] = model.rounds;
        expect(row).toMatchObject({
            budgetText: '$0 of $1,000',
            firm: EVAL_PLAN.firm.displayName,
            label: 'Q1 push',
            openMemberCount: 1,
            status: RoundStatus.Open,
            statusLabel: 'Open',
        });
    });

    it('carries payouts, cycle days and the in-progress text on each round row', () => {
        const closedRound = round(
            EVAL_PLAN,
            'Closed push',
            '2026-01-01',
            RoundStatus.Closed,
            { closedOn: '2026-03-01' },
        );
        const openRound = round(
            EVAL_PLAN,
            'Open push',
            '2026-04-01',
            RoundStatus.Open,
        );
        const closedMember = account(EVAL_PLAN, {
            purchasedOn: '2026-01-05',
            roundId: closedRound.id,
        });
        const busted = account(EVAL_PLAN, {
            purchasedOn: '2026-04-01',
            roundId: openRound.id,
        });
        const stillOpen = account(EVAL_PLAN, {
            purchasedOn: '2026-04-01',
            roundId: openRound.id,
        });
        const model = roundsPageModel(
            ROUNDS_TEXT,
            ACCOUNTS_TEXT,
            ledger({
                accounts: [closedMember, busted, stillOpen],
                events: [
                    event(closedMember, AccountEventKind.Busted, '2026-02-20'),
                    event(busted, AccountEventKind.Purchased, '2026-04-01'),
                    event(busted, AccountEventKind.Busted, '2026-04-05'),
                    event(stillOpen, AccountEventKind.Purchased, '2026-04-01'),
                ],
                fees: [
                    fee(
                        closedMember,
                        FeeKind.EvalPurchase,
                        10_000,
                        '2026-01-05',
                    ),
                ],
                payouts: [
                    payout(closedMember, 30_000, {
                        netCents: 30_000,
                        paidOn: '2026-02-15',
                    }),
                ],
                rounds: [closedRound, openRound],
            }),
            THRESHOLDS,
            14,
            [],
            TODAY,
        );
        const rowOf = (label: string) =>
            model.rounds.find((row) => row.label === label);
        expect(rowOf('Closed push')).toMatchObject({
            cycleDays: '41 days',
            openMemberCount: 0,
            payoutsCents: '$300',
            sortValues: {
                cycleDays: 41,
                netCents: 20_000,
                payoutsCents: 30_000,
                realizedMultiple: 3,
                spentCents: 10_000,
                toDateMultiple: 3,
            },
        });
        expect(rowOf('Open push')).toMatchObject({
            cycleDays: NOT_APPLICABLE,
            openMemberCount: 1,
            payoutsCents: '$0',
            sortValues: {
                cycleDays: null,
                likeThisEndsNetNegative: null,
                payoutsCents: 0,
                toDateMultiple: null,
            },
        });
    });

    it('states each firm spread with its rounds, multiples and the share positive with its interval and n', () => {
        const rounds = ['A', 'B', 'C'].map((name, index) =>
            round(
                EVAL_PLAN,
                `Round ${name}`,
                `2026-0${String(index + 1)}-01`,
                RoundStatus.Closed,
                { closedOn: `2026-0${String(index + 1)}-20` },
            ),
        );
        const members = rounds.map((r) =>
            account(EVAL_PLAN, { roundId: r.id }),
        );
        const payoutCents = [100_000, 25_000, 100_000];
        const model = roundsPageModel(
            ROUNDS_TEXT,
            ACCOUNTS_TEXT,
            ledger({
                accounts: members,
                fees: members.map((member, index) =>
                    fee(
                        member,
                        FeeKind.EvalPurchase,
                        50_000,
                        `2026-0${String(index + 1)}-01`,
                    ),
                ),
                payouts: members.map((member, index) =>
                    payout(member, payoutCents[index] ?? 0, {
                        netCents: payoutCents[index] ?? 0,
                        paidOn: `2026-0${String(index + 1)}-10`,
                    }),
                ),
                rounds,
            }),
            THRESHOLDS,
            14,
            [],
            TODAY,
        );
        expect(model.perFirm).toHaveLength(1);
        expect(model.perFirm[0]).toMatchObject({
            closedRounds: '3',
            firm: EVAL_PLAN.firm.displayName,
            mean: '1.5×',
            rounds: '3',
            sharePositive: 'only 3 results',
            sortValues: {
                closedRounds: 3,
                mean: 1.5,
                rounds: 3,
                sharePositive: null,
            },
            spread: '0.5× to 2×',
        });
    });

    it('states a firm spread from its closed rounds only and shows how many rounds that leaves out', () => {
        const closedWinner = round(
            EVAL_PLAN,
            'Closed winner',
            '2026-01-01',
            RoundStatus.Closed,
            { closedOn: '2026-02-01' },
        );
        const openRounds = ['A', 'B'].map((name, index) =>
            round(
                EVAL_PLAN,
                `Open ${name}`,
                `2026-0${String(index + 3)}-01`,
                RoundStatus.Open,
            ),
        );
        const winnerMember = account(EVAL_PLAN, { roundId: closedWinner.id });
        const openMembers = openRounds.map((r) =>
            account(EVAL_PLAN, { roundId: r.id }),
        );
        const model = roundsPageModel(
            ROUNDS_TEXT,
            ACCOUNTS_TEXT,
            ledger({
                accounts: [winnerMember, ...openMembers],
                fees: [
                    fee(
                        winnerMember,
                        FeeKind.EvalPurchase,
                        50_000,
                        '2026-01-01',
                    ),
                    ...openMembers.map((member, index) =>
                        fee(
                            member,
                            FeeKind.EvalPurchase,
                            50_000,
                            `2026-0${String(index + 3)}-01`,
                        ),
                    ),
                ],
                payouts: [
                    payout(winnerMember, 100_000, {
                        netCents: 100_000,
                        paidOn: '2026-01-10',
                    }),
                ],
                rounds: [closedWinner, ...openRounds],
            }),
            THRESHOLDS,
            14,
            [],
            TODAY,
        );
        expect(model.perFirm[0]).toMatchObject({
            closedRounds: '1',
            mean: '2×',
            rounds: '3',
            sharePositive: 'only 1 result',
            sortValues: {
                closedRounds: 1,
                mean: 2,
                rounds: 3,
                sharePositive: null,
            },
            spread: null,
        });
    });

    it('counts a round without a firm in the unassigned count', () => {
        const unassigned = round(
            EVAL_PLAN,
            'Loose round',
            '2026-01-01',
            RoundStatus.Open,
            { externalFirmId: null, firmId: null },
        );
        const model = roundsPageModel(
            ROUNDS_TEXT,
            ACCOUNTS_TEXT,
            ledger({ rounds: [unassigned] }),
            THRESHOLDS,
            14,
            [],
            TODAY,
        );
        expect(model.unassignedRoundCount).toBe(1);
        expect(model.perFirm).toEqual([]);
    });

    it("feeds the user's own realized outcomes into the modeled P(round net negative), instead of leaving it stuck at N/A", () => {
        const closedRound = round(
            EVAL_PLAN,
            'Q1 push',
            '2026-06-01',
            RoundStatus.Closed,
            { closedOn: '2026-07-01' },
        );
        const member = account(EVAL_PLAN, {
            purchasedOn: '2026-06-01',
            roundId: closedRound.id,
            status: AccountStatus.Busted,
        });
        const winner = account(EVAL_PLAN, {
            purchasedOn: '2026-06-01',
            status: AccountStatus.Busted,
        });
        const model = roundsPageModel(
            ROUNDS_TEXT,
            ACCOUNTS_TEXT,
            ledger({
                accounts: [member, winner],
                events: [
                    event(member, AccountEventKind.Busted, '2026-06-15'),
                    event(winner, AccountEventKind.EvalPassed, '2026-06-05'),
                    event(winner, AccountEventKind.Busted, '2026-06-25'),
                ],
                fees: [member, winner].map((owner) =>
                    fee(owner, FeeKind.EvalPurchase, 15_000, '2026-06-01'),
                ),
                payouts: [
                    payout(winner, 90_000, {
                        netCents: 90_000,
                        paidOn: '2026-06-20',
                    }),
                ],
                rounds: [closedRound],
            }),
            { ...THRESHOLDS, minEvalAttempts: 2 },
            14,
            [],
            TODAY,
        );
        const [row] = model.rounds;
        if (row === undefined) throw new Error('expected the round to appear');
        expect(row.chanceBasis).toBe('1 attempt, quick estimate 50%');
        expect(model.chanceMissingReason).toBeNull();
        expect(row.chance).toBe(
            ROUNDS_TEXT.format.simulatedShare(
                row.sortValues.likeThisEndsNetNegative ?? NaN,
                500,
            ),
        );
    });

    it('says one ended attempt is too few for a P(round net negative)', () => {
        const closedRound = round(
            EVAL_PLAN,
            'Q1 push',
            '2026-06-01',
            RoundStatus.Closed,
            { closedOn: '2026-07-01' },
        );
        const member = account(EVAL_PLAN, {
            purchasedOn: '2026-06-01',
            roundId: closedRound.id,
            status: AccountStatus.Busted,
        });
        const model = roundsPageModel(
            ROUNDS_TEXT,
            ACCOUNTS_TEXT,
            ledger({
                accounts: [member],
                events: [event(member, AccountEventKind.Busted, '2026-06-15')],
                fees: [fee(member, FeeKind.EvalPurchase, 15_000, '2026-06-01')],
                rounds: [closedRound],
            }),
            THRESHOLDS,
            14,
            [],
            TODAY,
        );
        const [row] = model.rounds;
        if (row === undefined) throw new Error('expected the round to appear');
        expect(model.chanceMissingReason).toBe('1 ended attempt is too few');
        expect(row.chance).toBe(NOT_APPLICABLE);
        expect(row.chanceBasis).toBeNull();
        expect(row.sortValues.likeThisEndsNetNegative).toBeNull();
        expect(model.perFirm[0]?.sharePositive).toBe('only 1 result');
    });

    it('suggests a round for accounts purchased close together at the same firm and not yet in a round', () => {
        const first = account(EVAL_PLAN, {
            purchasedOn: '2026-06-01',
            roundId: null,
        });
        const second = account(EVAL_PLAN, {
            purchasedOn: '2026-06-05',
            roundId: null,
        });
        const otherFirm = account(OTHER_FIRM_EVAL_PLAN, {
            purchasedOn: '2026-06-02',
            roundId: null,
        });
        const model = roundsPageModel(
            ROUNDS_TEXT,
            ACCOUNTS_TEXT,
            ledger({ accounts: [first, second, otherFirm] }),
            THRESHOLDS,
            14,
            [],
            TODAY,
        );
        expect(model.suggestions).toHaveLength(1);
        expect(model.suggestions[0]).toMatchObject({
            earliestPurchase: '2026-06-01',
            firm: EVAL_PLAN.firm.displayName,
            latestPurchase: '2026-06-05',
            memberCount: 2,
        });
    });

    it('names a suggested round after its firm and month, and after the day when that name is taken', () => {
        const suggestion = { earliestPurchase: '2026-10-19', firm: 'Topstep' };
        const { format } = ROUNDS_TEXT;
        expect(roundNameFor(format, suggestion, new Set())).toBe(
            'Topstep, Oct 2026',
        );
        expect(
            roundNameFor(format, suggestion, new Set(['Topstep, Oct 2026'])),
        ).toBe('Topstep, 19 Oct 2026');
    });

    it('does not suggest a round for a single ungrouped account', () => {
        const alone = account(EVAL_PLAN, {
            purchasedOn: '2026-06-01',
            roundId: null,
        });
        const model = roundsPageModel(
            ROUNDS_TEXT,
            ACCOUNTS_TEXT,
            ledger({ accounts: [alone] }),
            THRESHOLDS,
            14,
            [],
            TODAY,
        );
        expect(model.suggestions).toEqual([]);
    });
});

function measuredLagCard() {
    const closedRound = round(
        EVAL_PLAN,
        'Q1 push',
        '2026-06-01',
        RoundStatus.Closed,
        { closedOn: '2026-07-01' },
    );
    const replaced = account(EVAL_PLAN, {
        purchasedOn: '2026-05-04',
        status: AccountStatus.Busted,
    });
    const member = account(EVAL_PLAN, {
        purchasedOn: '2026-06-05',
        replacesAccountId: replaced.id,
        roundId: closedRound.id,
    });
    const model = nextRoundCardModelOf(ROUNDS_TEXT, ACCOUNTS_TEXT, {
        availableCents: null,
        ledger: ledger({
            accounts: [replaced, member],
            events: [
                purchased(replaced),
                event(replaced, AccountEventKind.Busted, '2026-06-01'),
                purchased(member),
            ],
            rounds: [closedRound],
        }),
        rulebook: DEFAULT_RULEBOOK,
        runId: 1,
        today: TODAY,
        trades: 0,
    });
    if (model === null) throw new Error('expected a next-round card model');
    return model;
}

describe('nextRoundCardModelOf', () => {
    it('returns null when there is no closed round', () => {
        const openRound = round(
            EVAL_PLAN,
            'Q1 push',
            '2026-06-01',
            RoundStatus.Open,
        );
        const member = account(EVAL_PLAN, {
            purchasedOn: '2026-06-01',
            roundId: openRound.id,
        });
        const model = nextRoundCardModelOf(ROUNDS_TEXT, ACCOUNTS_TEXT, {
            availableCents: null,
            ledger: ledger({ accounts: [member], rounds: [openRound] }),
            rulebook: DEFAULT_RULEBOOK,
            runId: 1,
            today: TODAY,
            trades: 0,
        });
        expect(model).toBeNull();
    });

    it('returns null when the closed round has no resolvable plan', () => {
        const closedRound = round(
            EVAL_PLAN,
            'Q1 push',
            '2026-06-01',
            RoundStatus.Closed,
            {
                closedOn: '2026-07-01',
            },
        );
        const model = nextRoundCardModelOf(ROUNDS_TEXT, ACCOUNTS_TEXT, {
            availableCents: null,
            ledger: ledger({ accounts: [], rounds: [closedRound] }),
            rulebook: DEFAULT_RULEBOOK,
            runId: 1,
            today: TODAY,
            trades: 0,
        });
        expect(model).toBeNull();
    });

    it('builds a next-round request from the closed round, with option B capped at the available bankroll', () => {
        const closedRound = round(
            EVAL_PLAN,
            'Q1 push',
            '2026-06-01',
            RoundStatus.Closed,
            {
                closedOn: '2026-07-01',
            },
        );
        const member = account(EVAL_PLAN, {
            purchasedOn: '2026-06-01',
            roundId: closedRound.id,
        });
        const model = nextRoundCardModelOf(ROUNDS_TEXT, ACCOUNTS_TEXT, {
            availableCents: 20_000,
            ledger: ledger({
                accounts: [member],
                fees: [fee(member, FeeKind.EvalPurchase, 10_000, '2026-06-01')],
                payouts: [payout(member, 30_000, { paidOn: '2026-06-25' })],
                rounds: [closedRound],
            }),
            rulebook: DEFAULT_RULEBOOK,
            runId: 7,
            today: TODAY,
            trades: 0,
        });
        if (model === null) throw new Error('expected a next-round card model');
        expect(model.roundId).toBe(closedRound.id);
        expect(model.request.runId).toBe(7);
        expect(model.request.optionA.startingBankroll).toBeCloseTo(100);
        expect(model.request.optionB.startingBankroll).toBeCloseTo(200);
        expect(model.request.variant.plan.firmId).toBe(EVAL_PLAN.firm.id);
        expect(model.request.variant.base.rrRatio).toBe(
            DEFAULT_RULEBOOK.strategy.rr,
        );
        expect(model.request.variant.base.winrate).toBe(
            DEFAULT_RULEBOOK.strategy.winrate,
        );
        expect(model.scaleGate.status).toBe(ScaleGateStatus.ThresholdsNotSet);
    });

    it(
        "caps option B at option A's budget when no available bankroll figure is known " +
            'yet, instead of leaving it uncapped',
        () => {
            const closedRound = round(
                EVAL_PLAN,
                'Q1 push',
                '2026-06-01',
                RoundStatus.Closed,
                { closedOn: '2026-07-01' },
            );
            const member = account(EVAL_PLAN, {
                purchasedOn: '2026-06-01',
                roundId: closedRound.id,
            });
            const model = nextRoundCardModelOf(ROUNDS_TEXT, ACCOUNTS_TEXT, {
                availableCents: null,
                ledger: ledger({
                    accounts: [member],
                    fees: [
                        fee(member, FeeKind.EvalPurchase, 10_000, '2026-06-01'),
                    ],
                    payouts: [payout(member, 30_000, { paidOn: '2026-06-25' })],
                    rounds: [closedRound],
                }),
                rulebook: DEFAULT_RULEBOOK,
                runId: 1,
                today: TODAY,
                trades: 0,
            });
            if (model === null)
                throw new Error('expected a next-round card model');
            expect(model.request.optionA.startingBankroll).toBeCloseTo(100);
            expect(model.request.optionB.startingBankroll).toBeCloseTo(100);
        },
    );

    describe('the measured rebuy lag of the plan (PT-111, F-76 (2))', () => {
        it('prices the next round at the lag measured on the plan, not at the assumed zero', () => {
            const model = measuredLagCard();
            const { policy } = model.request.variant;
            expect(policy.rebuyLagDays).toBe(3);
            expect(policy.rebuyLagBasis).toBe(RebuyLagBasis.Measured);
            expect(model.rebuyLagNote).toContain(
                'Days until a new account: 3, from 1 of your own.',
            );
            expect(model.rebuyLagNote).toContain(
                'Days until a new account: 3, from 1 of your own.',
            );
        });

        it('keeps the assumed zero, and says so, when no replacement on the plan could be measured', () => {
            const closedRound = round(
                EVAL_PLAN,
                'Q1 push',
                '2026-06-01',
                RoundStatus.Closed,
                { closedOn: '2026-07-01' },
            );
            const member = account(EVAL_PLAN, {
                purchasedOn: '2026-06-01',
                roundId: closedRound.id,
            });
            const model = nextRoundCardModelOf(ROUNDS_TEXT, ACCOUNTS_TEXT, {
                availableCents: null,
                ledger: ledger({ accounts: [member], rounds: [closedRound] }),
                rulebook: DEFAULT_RULEBOOK,
                runId: 1,
                today: TODAY,
                trades: 0,
            });
            if (model === null)
                throw new Error('expected a next-round card model');
            const { policy } = model.request.variant;
            expect(policy.rebuyLagDays).toBe(0);
            expect(policy.rebuyLagBasis).toBe(RebuyLagBasis.AssumedZero);
            expect(model.rebuyLagNote).toContain(
                'A lost account is replaced the same day, because you have not replaced one on this plan yet.',
            );
        });
    });

    it('returns null when the closed round mixes members on different plans', () => {
        const closedRound = round(
            EVAL_PLAN,
            'Q1 push',
            '2026-06-01',
            RoundStatus.Closed,
            {
                closedOn: '2026-07-01',
            },
        );
        const memberA = account(EVAL_PLAN, {
            purchasedOn: '2026-06-01',
            roundId: closedRound.id,
        });
        const memberB = account(SAME_FIRM_SECOND_EVAL_PLAN, {
            purchasedOn: '2026-06-02',
            roundId: closedRound.id,
        });
        const model = nextRoundCardModelOf(ROUNDS_TEXT, ACCOUNTS_TEXT, {
            availableCents: null,
            ledger: ledger({
                accounts: [memberA, memberB],
                rounds: [closedRound],
            }),
            rulebook: DEFAULT_RULEBOOK,
            runId: 1,
            today: TODAY,
            trades: 0,
        });
        expect(model).toBeNull();
    });

    it("does not price a round's ledger-only member as the checked plan's, and names it as left out", () => {
        const closedRound = round(
            EVAL_PLAN,
            'Q1 push',
            '2026-06-01',
            RoundStatus.Closed,
            {
                closedOn: '2026-07-01',
            },
        );
        const member = account(EVAL_PLAN, {
            purchasedOn: '2026-06-01',
            roundId: closedRound.id,
        });
        const ledgerOnlyMember = account(EVAL_PLAN, {
            label: 'My own tracked-account',
            planLabel: 'My own tracked plan',
            planSerial: null,
            purchasedOn: '2026-06-03',
            roundId: closedRound.id,
            tracking: AccountTracking.LedgerOnly,
        });
        const model = nextRoundCardModelOf(ROUNDS_TEXT, ACCOUNTS_TEXT, {
            availableCents: null,
            ledger: ledger({
                accounts: [member, ledgerOnlyMember],
                fees: [
                    fee(member, FeeKind.EvalPurchase, 10_000, '2026-06-01'),
                    fee(
                        ledgerOnlyMember,
                        FeeKind.EvalPurchase,
                        99_000,
                        '2026-06-03',
                    ),
                ],
                payouts: [payout(member, 30_000, { paidOn: '2026-06-25' })],
                rounds: [closedRound],
            }),
            rulebook: DEFAULT_RULEBOOK,
            runId: 1,
            today: TODAY,
            trades: 0,
        });
        if (model === null) throw new Error('expected a next-round card model');
        expect(model.request.optionA.startingBankroll).toBeCloseTo(100);
        expect(model.leftOutLabels).toEqual(['My own tracked-account']);
    });

    it('uses the measured round cycle for the day budget once the sample of closed rounds is adequate', () => {
        const closedRound = round(
            EVAL_PLAN,
            'Q1 push',
            '2026-06-01',
            RoundStatus.Closed,
            {
                closedOn: '2026-07-01',
            },
        );
        const member = account(EVAL_PLAN, {
            purchasedOn: '2026-06-01',
            roundId: closedRound.id,
        });
        const model = nextRoundCardModelOf(ROUNDS_TEXT, ACCOUNTS_TEXT, {
            availableCents: null,
            ledger: ledger({
                accounts: [member],
                fees: [fee(member, FeeKind.EvalPurchase, 10_000, '2026-06-01')],
                payouts: [payout(member, 30_000, { paidOn: '2026-06-25' })],
                rounds: [closedRound],
            }),
            rulebook: {
                ...DEFAULT_RULEBOOK,
                samples: { ...DEFAULT_RULEBOOK.samples, minClosedRounds: 1 },
            },
            runId: 1,
            today: TODAY,
            trades: 0,
        });
        if (model === null) throw new Error('expected a next-round card model');
        expect(model.measuredCycleDays).toBe(24);
        expect(model.request.dayBudget).toBe(24);
    });
});

function bankrollTimelineResult(
    overrides: Partial<BankrollTimelineResult> = {},
): BankrollTimelineResult {
    return {
        assumptions: TEST_ASSUMPTIONS,
        buyingPolicy: {
            accountLimit: 3,
            isDefaultLimit: true,
            liveTransferHazard: null,
            purchase: { kind: PurchaseOutlookKind.Covered },
            waitingLimit: { kind: WaitingLimitKind.Idle, sessions: 5 },
        },
        cardsBoughtP50: 1,
        cashP10: [100, 100],
        cashP50: [100, 150],
        cashP90: [100, 200],
        cumulativeSpendP10: [0, 0],
        cumulativeSpendP50: [0, 0],
        cumulativeSpendP90: [0, 0],
        days: [0, 1],
        finalNetP50: 50,
        measuredCycleDays: null,
        pathRuin: fraction(0.1),
        payoutP10: [0, 0],
        payoutP50: [0, 0],
        payoutP90: [0, 0],
        pFinalNetNegative: fraction(0.2),
        trials: 2000,
        withdrawnP10: [0, 0],
        withdrawnP50: [0, 0],
        withdrawnP90: [0, 0],
        ...overrides,
    };
}

describe('nextRoundResultSummaryOf', () => {
    it('measures the median monthly net as payouts minus spend, never the cash path that payouts never reach (PT-50 escalation on PT-62)', () => {
        const summary = nextRoundResultSummaryOf(ROUNDS_TEXT, ENGINE_TEXT, {
            dayBudget: 21,
            optionABudget: 300,
            optionAResult: bankrollTimelineResult({
                cashP50: [300, 200],
                finalNetP50: 300,
                withdrawnP50: [0, 400],
            }),
            optionBBudget: 600,
            optionBResult: bankrollTimelineResult({
                cashP50: [600, 400],
                finalNetP50: 600,
                withdrawnP50: [0, 800],
            }),
            scaleGate: { status: ScaleGateStatus.Ready, unmetConditions: [] },
        });
        expect(summary.optionA.medianMonthlyNet).toBe('$300');
        expect(summary.optionB.medianMonthlyNet).toBe('$600');
        expect(summary.recommended).toBe(NextRoundRecommendation.OptionB);
    });

    it('marks option B "scale gate not met" when the gate has an unmet condition', () => {
        const summary = nextRoundResultSummaryOf(ROUNDS_TEXT, ENGINE_TEXT, {
            dayBudget: 60,
            optionABudget: 100,
            optionAResult: bankrollTimelineResult({ finalNetP50: 0 }),
            optionBBudget: 300,
            optionBResult: bankrollTimelineResult({ finalNetP50: 600 }),
            scaleGate: {
                status: ScaleGateStatus.NotEnoughSample,
                unmetConditions: [ScaleGateUnmetCondition.TradesBelowThreshold],
            },
        });
        expect(summary.optionA.scaleGateNote).toBeNull();
        expect(summary.optionB.scaleGateNote).toBe(
            'Not ready for larger accounts',
        );
        expect(summary.recommended).toBeNull();
    });

    it.each([
        ['both options lose money', ScaleGateStatus.Ready, -900, -600, false],
        [
            'the option you are ready for loses money',
            ScaleGateStatus.NotPositiveAfterCost,
            -900,
            600,
            false,
        ],
        [
            'nothing can be bought',
            ScaleGateStatus.NotPositiveAfterCost,
            300,
            0,
            true,
        ],
    ])('recommends nothing when %s', (_name, status, netA, netB, isShort) => {
        const { buyingPolicy } = bankrollTimelineResult();
        const summary = nextRoundResultSummaryOf(ROUNDS_TEXT, ENGINE_TEXT, {
            dayBudget: 60,
            optionABudget: 100,
            optionAResult: bankrollTimelineResult({
                buyingPolicy: isShort
                    ? {
                          ...buyingPolicy,
                          purchase: {
                              available: dollars(50),
                              cost: PurchaseCostKind.Evaluation,
                              kind: PurchaseOutlookKind.Nothing,
                              limit: PurchaseLimitKind.Bankroll,
                              needed: dollars(100),
                          },
                      }
                    : buyingPolicy,
                finalNetP50: netA,
            }),
            optionBBudget: 300,
            optionBResult: bankrollTimelineResult({ finalNetP50: netB }),
            scaleGate: { status, unmetConditions: [] },
        });
        expect(summary.recommended).toBeNull();
    });

    it('never recommends option B while the scale gate is not ready, even when it has the higher expected monthly net', () => {
        const summary = nextRoundResultSummaryOf(ROUNDS_TEXT, ENGINE_TEXT, {
            dayBudget: 60,
            optionABudget: 100,
            optionAResult: bankrollTimelineResult({ finalNetP50: 10 }),
            optionBBudget: 300,
            optionBResult: bankrollTimelineResult({ finalNetP50: 600 }),
            scaleGate: {
                status: ScaleGateStatus.NotPositiveAfterCost,
                unmetConditions: [
                    ScaleGateUnmetCondition.PooledNetNotBeyondNoise,
                ],
            },
        });
        expect(summary.recommended).toBe(NextRoundRecommendation.OptionA);
    });

    it('recommends option B once the scale gate is ready and option B has the higher expected monthly net', () => {
        const summary = nextRoundResultSummaryOf(ROUNDS_TEXT, ENGINE_TEXT, {
            dayBudget: 60,
            optionABudget: 100,
            optionAResult: bankrollTimelineResult({ finalNetP50: 10 }),
            optionBBudget: 300,
            optionBResult: bankrollTimelineResult({ finalNetP50: 600 }),
            scaleGate: { status: ScaleGateStatus.Ready, unmetConditions: [] },
        });
        expect(summary.recommended).toBe(NextRoundRecommendation.OptionB);
    });

    it('marks option B "thresholds not set" when the scale gate has no thresholds', () => {
        const summary = nextRoundResultSummaryOf(ROUNDS_TEXT, ENGINE_TEXT, {
            dayBudget: 60,
            optionABudget: 100,
            optionAResult: bankrollTimelineResult(),
            optionBBudget: 300,
            optionBResult: bankrollTimelineResult(),
            scaleGate: {
                status: ScaleGateStatus.ThresholdsNotSet,
                unmetConditions: [],
            },
        });
        expect(summary.optionB.scaleGateNote).toBe('Not filled in');
    });

    it('reports P(round net negative) and path ruin as percentages, and recommends the option with the higher expected monthly net', () => {
        const summary = nextRoundResultSummaryOf(ROUNDS_TEXT, ENGINE_TEXT, {
            dayBudget: 60,
            optionABudget: 100,
            optionAResult: bankrollTimelineResult({
                finalNetP50: 400,
                pathRuin: fraction(0.1),
                pFinalNetNegative: fraction(0.2),
            }),
            optionBBudget: 300,
            optionBResult: bankrollTimelineResult({ finalNetP50: 10 }),
            scaleGate: { status: ScaleGateStatus.Ready, unmetConditions: [] },
        });
        expect(summary.optionA.pRoundNetNegative).toBe('20%');
        expect(summary.optionA.pathRuin).toBe('10%');
        expect(summary.optionA.scaleGateNote).toBeNull();
        expect(summary.optionB.scaleGateNote).toBeNull();
        expect(summary.recommended).toBe(NextRoundRecommendation.OptionA);
    });
});

describe('the rounds model in Dutch', () => {
    it('writes the budget, cycle and share of a round in Dutch and keeps its status value', () => {
        const closedRound = round(
            EVAL_PLAN,
            'Q1 push',
            '2026-01-01',
            RoundStatus.Closed,
            { budgetCents: usdCents(100_000), closedOn: '2026-03-01' },
        );
        const member = account(EVAL_PLAN, {
            purchasedOn: '2026-01-05',
            roundId: closedRound.id,
        });
        const rows = ledger({
            accounts: [member],
            events: [event(member, AccountEventKind.Busted, '2026-02-20')],
            fees: [fee(member, FeeKind.EvalPurchase, 10_000, '2026-01-05')],
            payouts: [
                payout(member, 35_000, {
                    netCents: 35_000,
                    paidOn: '2026-02-15',
                }),
            ],
            rounds: [closedRound],
        });
        const modelWith = (minClosedRounds: null | number) =>
            roundsPageModel(
                DUTCH_ROUNDS_TEXT,
                DUTCH_ACCOUNTS_TEXT,
                rows,
                { ...THRESHOLDS, minClosedRounds },
                14,
                [],
                TODAY,
            );
        const model = modelWith(1);
        expect(model.rounds[0]).toMatchObject({
            budgetText: '$\u{A0}100 van $\u{A0}1.000',
            cycleDays: '41 dagen',
            label: 'Q1 push',
            openMemberCount: 0,
            realizedMultiple: '3,5×',
            status: RoundStatus.Closed,
            statusLabel: 'Gesloten',
        });
        expect(model.perFirm[0]?.sharePositive).toBe(
            '100% van 1 (tussen 21% en 100%)',
        );
        expect(model.perFirm[0]?.sortValues.sharePositive).toBe(1);
        expect(modelWith(null).perFirm[0]?.sharePositive).toBe(
            'maar 1 resultaat',
        );
    });
});

describe('roundsModel duplication guards (PT-62e)', () => {
    const roundsModelSource = readFileSync(
        path.join(
            process.cwd(),
            'src/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rounds/roundsModel.ts',
        ),
        'utf8',
    );

    it('reads the shared default eval and funded day constants, not its own copy', () => {
        expect(roundsModelSource).toMatch(
            /import\s*{[^}]*DEFAULT_FUNDED_HORIZON_DAYS[^}]*}\s*from\s*'~\/app\/\[locale\]\/\(dashboard\)\/profile\/prop-calculator\/_components\/calculatorReducer'/,
        );
        expect(roundsModelSource).toMatch(
            /import\s*{[^}]*DEFAULT_MAX_EVAL_DAYS[^}]*}\s*from\s*'~\/app\/\[locale\]\/\(dashboard\)\/profile\/prop-calculator\/_components\/calculatorReducer'/,
        );
        expect(roundsModelSource).not.toMatch(/=\s*60;/);
    });

    it('assembles the scale gate inputs through scaleGateFromLedger, not a re-derived copy', () => {
        expect(roundsModelSource).not.toContain('scaleGateOf(');
        expect(roundsModelSource).toContain('scaleGateFromLedger(');
    });
});
