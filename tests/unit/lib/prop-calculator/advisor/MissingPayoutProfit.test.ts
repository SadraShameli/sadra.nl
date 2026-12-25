import { describe, expect, it } from 'vitest';

import {
    AccountReconstruction,
    type AccountSnapshotInput,
    DashboardBalanceConvention,
    DEFAULT_RULEBOOK,
    fundedPayoutRuleContextOf,
    LIVE_TRIGGER_NOT_CHECKED,
    NO_PENDING_PAYOUT_COUNTS,
    PayoutBlockReasonKind,
    payoutPath,
    payoutReadiness,
    PayoutReadinessKind,
    PayoutRequestDecisionKind,
    PayoutRequestRule,
    type PayoutWait,
    PayoutWaitBasis,
    SizingStage,
} from '~/lib/prop-calculator/advisor';
import {
    CENTS_PER_DOLLAR,
    dollars,
    PayoutGate,
    type Plan,
    serializePlanId,
    TradingPhase,
    withOneTimeEarlyWithdrawalTaken,
} from '~/lib/prop-calculator/core';
import { ALL_FIRMS } from '~/lib/prop-calculator/firms';

const ACCOUNT_SIZE = 50_000;
const PLANS = ALL_FIRMS.flatMap((firm) => firm.plans).filter(
    (plan) => plan.accountSize === ACCOUNT_SIZE,
);
const PROFITS = [100, 300, 500, 1000, 1500, 2000, 2150, 2600];
const BEST_DAY_SHARES = [0.1, 1];
const ONE_STEP = 0.01;
const SMALLER_SHARES = Array.from({ length: 40 }, (_, index) => index / 40);
const UNSOLVED_EXTRAS = [50, 500, 1500, 2500, 4000, 7500, 15_000, 60_000];
const REQUEST = DEFAULT_RULEBOOK.payout.requestCents / CENTS_PER_DOLLAR;
const CUSHION = DEFAULT_RULEBOOK.payout.retainedCushionCents / CENTS_PER_DOLLAR;
const CYCLES: readonly Cycle[] = [
    { lastPayoutBalance: null, name: 'first payout' },
    { lastPayoutBalance: ACCOUNT_SIZE + 50, name: 'second payout' },
];

interface Cycle {
    readonly lastPayoutBalance: null | number;
    readonly name: string;
}

interface Situation {
    readonly balance: number;
    readonly bestDay: number;
    readonly cycle: Cycle;
    readonly plan: Plan;
}

function answersOf(situation: Situation) {
    const { plan } = situation;
    const { state, tracker } = fundedAccountOf(situation);
    const readiness = payoutReadiness(plan, state, tracker, {
        ...NO_PENDING_PAYOUT_COUNTS,
        liveTrigger: LIVE_TRIGGER_NOT_CHECKED,
        minRetainedCushion: CUSHION,
        payoutRequestSize: REQUEST,
        pendingPayouts: 0,
    });
    const decision = new PayoutRequestRule(DEFAULT_RULEBOOK).decide(
        fundedPayoutRuleContextOf({
            ...NO_PENDING_PAYOUT_COUNTS,
            liveTrigger: LIVE_TRIGGER_NOT_CHECKED,
            pendingPayouts: 0,
            personalRequestOverride: null,
            personalRetainedCushion: null,
            plan,
            state,
            tracker,
        }),
    );
    return { decision, readiness };
}

function complaintsAbout(situation: Situation): readonly string[] {
    if (isPossible(situation)) return [];
    const [onAccountPage, onBoard] = waitsOf(situation);
    if (!isConsistencyBlock(situation)) expect(onBoard).toEqual(onAccountPage);
    if (onBoard?.basis !== PayoutWaitBasis.Profit) {
        return UNSOLVED_EXTRAS.filter((extra) =>
            isPossible(withExtra(situation, extra)),
        ).map(
            (extra) => `no amount named, but ${String(extra)} more is enough`,
        );
    }
    const { largestDayProfit, profitStillNeeded } = onBoard;
    const isEnough = (extra: number, largestDay?: number): boolean =>
        isPossible(withExtra(situation, extra, largestDay));
    const isEnoughInOneDay = isEnough(profitStillNeeded, profitStillNeeded);
    return [
        ...(isEnough(profitStillNeeded)
            ? []
            : [`${String(profitStillNeeded)} more is not enough`]),
        ...[
            profitStillNeeded - ONE_STEP,
            ...SMALLER_SHARES.map((share) =>
                Math.floor(share * profitStillNeeded),
            ),
        ]
            .filter((extra) => isEnough(extra))
            .map(
                (extra) =>
                    `${String(extra)} is enough, ${String(profitStillNeeded)} is said`,
            ),
        ...(isEnoughInOneDay === (largestDayProfit === undefined)
            ? []
            : ['one day with all the profit is described wrongly']),
        ...(largestDayProfit === undefined ||
        (isEnough(profitStillNeeded, largestDayProfit) &&
            !isEnough(profitStillNeeded, largestDayProfit + ONE_STEP))
            ? []
            : [`the largest day ${String(largestDayProfit)} is not the limit`]),
    ];
}

function fundedAccountOf({ balance, bestDay, cycle, plan }: Situation) {
    const { lastPayoutBalance } = cycle;
    const snapshot: AccountSnapshotInput = {
        asOf: '2026-09-21',
        balance: dollars(balance),
        cycleBestDayProfit: dollars(bestDay),
        dashboardConvention: DashboardBalanceConvention.Nominal,
        firstFundedTradeOn: '2026-05-01',
        highestEodBalance: dollars(balance),
        highestIntradayBalance: dollars(balance),
        payoutsTaken: lastPayoutBalance === null ? 0 : 1,
        qualifyingDaysSinceLastPayout: 20,
        stage: SizingStage.Funded,
        tradingDays: 40,
        ...(lastPayoutBalance !== null && {
            balanceAtLastPayout: dollars(lastPayoutBalance),
            lastPayoutOn: '2026-07-01',
        }),
    };
    const account = AccountReconstruction.rebuild(
        snapshot,
        plan,
        null,
        NO_PENDING_PAYOUT_COUNTS,
        DEFAULT_RULEBOOK.live.cushionPercent,
    );
    if (
        account.kind !== TradingPhase.Funded ||
        account.fundedTracker === null
    ) {
        throw new Error('expected a funded account with a payout tracker');
    }
    return { state: account.state, tracker: account.fundedTracker };
}

function isConsistencyBlock(situation: Situation): boolean {
    const { decision } = answersOf(situation);
    return (
        decision.kind === PayoutRequestDecisionKind.NotEligible &&
        decision.reason.kind === PayoutBlockReasonKind.Gate &&
        decision.reason.gate === PayoutGate.FundedConsistency
    );
}

function isPossible(situation: Situation): boolean {
    const { decision, readiness } = answersOf(situation);
    const isRequest = decision.kind === PayoutRequestDecisionKind.Request;
    const isEligible = readiness.kind === PayoutReadinessKind.Eligible;
    if (isRequest !== isEligible) {
        throw new Error(
            `the account page says ${decision.kind}, the board ${readiness.kind}`,
        );
    }
    return isRequest;
}

function planOf(serial: string): Plan {
    const plan = PLANS.find(({ id }) => serializePlanId(id) === serial);
    if (plan === undefined) throw new Error(`${serial} missing`);
    return plan;
}

function situationAt(plan: Plan, balance: number): Situation {
    const [cycle] = CYCLES;
    if (cycle === undefined) throw new Error('no cycle');
    return { balance, bestDay: 0, cycle, plan };
}

function waitsOf(situation: Situation): readonly (null | PayoutWait)[] {
    const { decision, readiness } = answersOf(situation);
    return [
        decision.kind === PayoutRequestDecisionKind.Wait ? decision.wait : null,
        readiness.kind === PayoutReadinessKind.Blocked ? readiness.wait : null,
    ];
}

function withExtra(
    situation: Situation,
    extra: number,
    largestDay = 0,
): Situation {
    return {
        ...situation,
        balance:
            Math.round((situation.balance + extra) * CENTS_PER_DOLLAR) /
            CENTS_PER_DOLLAR,
        bestDay: Math.max(situation.bestDay, largestDay),
    };
}

describe('the profit that is still needed is the smallest amount after which the payout is possible', () => {
    it.each(
        PLANS.flatMap((plan) =>
            CYCLES.map((cycle) => ({
                cycle,
                name: `${serializePlanId(plan.id)}, ${cycle.name}`,
                plan,
            })),
        ),
    )('$name', ({ cycle, plan }) => {
        expect(
            PROFITS.flatMap((profit) =>
                BEST_DAY_SHARES.flatMap((share) =>
                    complaintsAbout({
                        balance: ACCOUNT_SIZE + profit,
                        bestDay: Math.floor(profit * share),
                        cycle,
                        plan,
                    }).map(
                        (complaint) =>
                            `+${String(profit)}, best day ${String(share)}: ${complaint}`,
                    ),
                ),
            ),
        ).toEqual([]);
    });
});

describe('the steps of the payout path', () => {
    it.each(PLANS.map((plan) => ({ name: serializePlanId(plan.id), plan })))(
        'never need more than the profit that is still needed, and one of them needs all of it: $name',
        ({ plan }) => {
            for (const profit of PROFITS) {
                const situation = {
                    ...situationAt(plan, ACCOUNT_SIZE + profit),
                    bestDay: profit,
                };
                const [, wait] = waitsOf(situation);
                if (wait?.basis !== PayoutWaitBasis.Profit) continue;
                const { state, tracker } = fundedAccountOf(situation);
                const amounts = payoutPath(
                    state,
                    plan,
                    tracker,
                    CUSHION,
                    REQUEST,
                )
                    .filter(({ satisfied }) => !satisfied)
                    .map(({ remaining }) => remaining ?? 0);
                expect(Math.max(...amounts)).toBeCloseTo(
                    wait.profitStillNeeded,
                    2,
                );
            }
        },
    );
});

describe('the steps of a plan with the one-time early withdrawal', () => {
    const plan = withOneTimeEarlyWithdrawalTaken(
        planOf('mffu-50000-pro'),
        true,
    );
    const earlyGates: ReadonlySet<PayoutGate> = new Set([
        PayoutGate.EarlyWithdrawalBelowFloor,
        PayoutGate.EarlyWithdrawalBelowMinimum,
    ]);

    it.each(
        [0, 1000, 2000].flatMap((cushion) =>
            [500, 1000, 1500, 2500].map((request) => ({ cushion, request })),
        ),
    )(
        'agree with the answer when $cushion stays and $request is asked',
        ({ cushion, request }) => {
            for (let balance = 49_000; balance <= 55_000; balance += 125) {
                const { state, tracker } = fundedAccountOf(
                    situationAt(plan, balance),
                );
                const readiness = payoutReadiness(plan, state, tracker, {
                    ...NO_PENDING_PAYOUT_COUNTS,
                    liveTrigger: LIVE_TRIGGER_NOT_CHECKED,
                    minRetainedCushion: cushion,
                    payoutRequestSize: request,
                    pendingPayouts: 0,
                });
                const open = payoutPath(
                    state,
                    plan,
                    tracker,
                    cushion,
                    request,
                ).filter(({ satisfied }) => !satisfied);
                if (readiness.kind === PayoutReadinessKind.Eligible) {
                    expect(open, String(balance)).toEqual([]);
                    continue;
                }
                const largest = Math.max(
                    ...open
                        .filter(({ gate }) => !earlyGates.has(gate))
                        .map(({ remaining }) => remaining ?? 0),
                );
                expect({
                    balance,
                    basis: PayoutWaitBasis.Profit,
                    largest,
                }).toEqual({
                    balance,
                    basis: readiness.wait?.basis,
                    largest:
                        readiness.wait?.basis === PayoutWaitBasis.Profit
                            ? readiness.wait.profitStillNeeded
                            : null,
                });
            }
        },
    );

    it('needs $2,666.67 from $49,000 when nothing has to stay', () => {
        const { state, tracker } = fundedAccountOf(situationAt(plan, 49_000));
        const step = payoutPath(state, plan, tracker, 0, 500).find(
            ({ gate }) => gate === PayoutGate.BelowMinPayoutProfit,
        );
        expect(step?.remaining).toBe(2666.67);
    });
});

describe('the plans of the review', () => {
    it.each([
        ['lucid-50000-pro', 50_300, 2300, 1040],
        ['fundednext-50000-flex', 50_300, 2300, undefined],
        ['e8futures-50000-zero-max-80', 50_000, 2500, undefined],
        ['mffu-50000-rapid', 50_500, 2100, undefined],
        ['tpt-50000', 50_500, 2000, undefined],
        ['apex-50000-eod', 50_500, 3100, 1800],
        ['apex-50000-intraday', 50_500, 3100, 1800],
    ])(
        '%s at %d needs %d more profit',
        (serial, balance, profitStillNeeded, largestDayProfit) => {
            const wait = {
                basis: PayoutWaitBasis.Profit,
                ...(largestDayProfit !== undefined && { largestDayProfit }),
                profitStillNeeded,
            };
            const situation = situationAt(planOf(serial), balance);
            expect(waitsOf(situation)).toEqual([wait, wait]);
        },
    );
});
