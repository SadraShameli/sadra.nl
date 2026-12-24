import { describe, expect, it } from 'vitest';

import {
    type PayoutPlannerAccountInput,
    PayoutPlannerMissingInput,
    PayoutPlannerResultKind,
    planPayoutReadiness,
} from '~/app/(app)/prop-calculator/_components/payoutPlanner/payoutPlannerModel';
import { decodePayoutPlannerUrlState } from '~/app/(app)/prop-calculator/_components/payoutPlanner/payoutPlannerUrlState';
import { payoutPlannerLinkForAccount } from '~/app/(app)/prop-calculator/accounts/_components/payoutPlannerLinkForAccount';
import {
    ALL_FIRMS,
    dollars,
    findFirm,
    FirmId,
    type Plan,
} from '~/lib/prop-calculator';
import {
    AccountReconstruction,
    type AccountSnapshotInput,
    createSizingAdvisor,
    DashboardBalanceConvention,
    DEFAULT_RULEBOOK,
    LIVE_TRIGGER_NOT_CHECKED,
    NO_PENDING_PAYOUT_COUNTS,
    payoutReadiness,
    PayoutReadinessKind,
    PayoutRequestDecisionKind,
    type RulebookParameters,
    SizingStage,
} from '~/lib/prop-calculator/advisor';
import {
    effectivePayoutRequest,
    newFundedCycleTracker,
    PayoutEvaluationKind,
    payoutInputsRead,
    TradingPhase,
} from '~/lib/prop-calculator/core';

const AS_OF = '2026-12-24';
const CUSHION = 2000;
const REQUESTS = [500, 1000, 1500, 2000, 2300, 2500];
const ALL_PLANS = ALL_FIRMS.flatMap((firm) => firm.plans);

const PLANS = [
    planOf(FirmId.TopStep, 'topstep-50000-standard-standard'),
    planOf(FirmId.Tradeify, 'tradeify-50000-select-flex'),
    planOf(FirmId.Mffu, 'mffu-50000-rapid-eod'),
];
const PAYOUTS = [
    { balance: 54_600, balanceAtLastPayout: null, payoutsTaken: 0 },
    { balance: 54_600, balanceAtLastPayout: 53_600, payoutsTaken: 1 },
    { balance: 53_500, balanceAtLastPayout: 53_600, payoutsTaken: 1 },
    { balance: 56_000, balanceAtLastPayout: 53_900, payoutsTaken: 2 },
];
const CASES = PLANS.flatMap((plan) =>
    PAYOUTS.map((payout) => ({
        ...payout,
        name: `${plan.label}, ${String(payout.payoutsTaken)} paid, $${String(payout.balance)}`,
        plan,
    })),
);

function engineVerdictsOf(
    plan: Plan,
    payoutsIssued: number,
    set: Partial<
        Pick<
            ReturnType<typeof newFundedCycleTracker>,
            'cycleBestDayProfit' | 'lastPayoutBalance'
        >
    >,
): string {
    return JSON.stringify(
        [0.02, 0.05, 0.08, 0.14].map((gain) => {
            const state = plan.initialState();
            plan.beginFundedPhase(state);
            const tracker = newFundedCycleTracker(state);
            state.balance = plan.accountSize * (1 + gain);
            state.qualifyingDays = 99;
            tracker.payoutsIssued = payoutsIssued;
            tracker.sessionDaysSinceAnchor = 99;
            Object.assign(tracker, set);
            return tracker.evaluatePayout({
                minRetainedCushion: 0,
                payoutRequestSize: undefined,
                plan,
                state,
            });
        }),
    );
}

function plannerInput(
    plan: Plan,
    overrides: Partial<PayoutPlannerAccountInput>,
): PayoutPlannerAccountInput {
    return {
        asOf: AS_OF,
        balance: dollars(54_600),
        balanceAtLastPayout: null,
        cycleBestDayProfit: null,
        firstFundedTradeOn: null,
        floorAtLastPayout: null,
        lastPayoutOn: null,
        payoutsTaken: 0,
        peak: dollars(57_000),
        plan,
        qualifyingDaysSinceLastPayout: 10,
        requestSize: dollars(500),
        rulebook: DEFAULT_RULEBOOK,
        ...overrides,
    };
}

function planOf(firmId: FirmId, serial: string): Plan {
    const plan = findFirm(firmId)?.findPlanBySerial(serial);
    if (!plan) throw new Error(`no plan ${serial}`);
    return plan;
}

function rulebookFor(request: number): RulebookParameters {
    return {
        ...DEFAULT_RULEBOOK,
        payout: {
            ...DEFAULT_RULEBOOK.payout,
            requestCents: request * 100,
            retainedCushionCents: CUSHION * 100,
        },
    };
}

function snapshotOf({
    balance,
    balanceAtLastPayout,
    payoutsTaken,
}: (typeof PAYOUTS)[number]): AccountSnapshotInput {
    return {
        asOf: AS_OF,
        balance: dollars(balance),
        balanceAtLastPayout:
            balanceAtLastPayout === null
                ? undefined
                : dollars(balanceAtLastPayout),
        dashboardConvention: DashboardBalanceConvention.Nominal,
        highestEodBalance: dollars(57_000),
        payoutsTaken,
        qualifyingDaysSinceLastPayout: 10,
        stage: SizingStage.Funded,
    };
}

describe('the inputs a payout verdict reads', () => {
    it.each(ALL_PLANS.map((plan) => [plan.label, plan] as const))(
        'names the balance at the last payout and the best day exactly when the engine uses them: %s',
        (_label, plan) => {
            for (const payoutsIssued of [0, 1, 2]) {
                const read = payoutInputsRead(plan, payoutsIssued);
                const start = plan.accountSize;
                const isUsesBalance =
                    engineVerdictsOf(plan, payoutsIssued, {
                        cycleBestDayProfit: start * 0.03,
                        lastPayoutBalance: start,
                    }) !==
                    engineVerdictsOf(plan, payoutsIssued, {
                        cycleBestDayProfit: start * 0.03,
                        lastPayoutBalance: start * 1.1,
                    });
                const isUsesBestDay =
                    engineVerdictsOf(plan, payoutsIssued, {
                        cycleBestDayProfit: 0,
                    }) !==
                    engineVerdictsOf(plan, payoutsIssued, {
                        cycleBestDayProfit: start,
                    });
                const isConcluded =
                    engineVerdictsOf(plan, payoutsIssued, {}).split(
                        'account-concluded',
                    ).length > 4;

                if (isConcluded) continue;
                expect(read.cycleBestDayProfit).toBe(isUsesBestDay);
                if (payoutsIssued > 0) {
                    expect(read.lastPayoutBalance).toBe(isUsesBalance);
                } else {
                    expect(read.lastPayoutBalance).toBe(false);
                }
            }
        },
    );
});

describe('the planner gives the verdict of the engine, the readiness and the advice', () => {
    it.each(CASES)('$name', (payout) => {
        const { balanceAtLastPayout, plan } = payout;
        for (const request of REQUESTS) {
            const rulebook = rulebookFor(request);
            const account = AccountReconstruction.rebuild(
                snapshotOf(payout),
                plan,
                null,
                NO_PENDING_PAYOUT_COUNTS,
                rulebook.live.cushionPercent,
            );
            if (
                account.kind !== TradingPhase.Funded ||
                account.fundedTracker === null
            ) {
                throw new Error('expected a funded account');
            }
            const requested = effectivePayoutRequest(plan, request);
            const evaluation = account.fundedTracker.evaluatePayout({
                minRetainedCushion: CUSHION,
                payoutRequestSize: requested,
                plan,
                state: account.state,
            });
            const engineAmount =
                evaluation.kind === PayoutEvaluationKind.Eligible &&
                evaluation.debited >=
                    Math.min(requested, plan.payoutRequestCap ?? Infinity)
                    ? evaluation.debited
                    : null;
            const readiness = payoutReadiness(
                plan,
                account.state,
                account.fundedTracker,
                {
                    ...NO_PENDING_PAYOUT_COUNTS,
                    liveTrigger: LIVE_TRIGGER_NOT_CHECKED,
                    minRetainedCushion: CUSHION,
                    payoutRequestSize: request,
                    pendingPayouts: 0,
                },
            );
            const documented = createSizingAdvisor(account, {
                paidPayoutsSinceLastLiveAccount: null,
                rulebook,
                snapshotAsOf: AS_OF,
                substate: null,
                today: AS_OF,
            }).assemble([]).payoutAdvice?.documented;
            const planned = planPayoutReadiness(
                plannerInput(plan, {
                    balance: dollars(payout.balance),
                    balanceAtLastPayout:
                        balanceAtLastPayout === null
                            ? null
                            : dollars(balanceAtLastPayout),
                    payoutsTaken: payout.payoutsTaken,
                    requestSize: dollars(request),
                    rulebook,
                }),
            );

            expect(planned.kind).toBe(
                engineAmount === null
                    ? PayoutPlannerResultKind.Blocked
                    : PayoutPlannerResultKind.Ready,
            );
            expect(
                planned.kind === PayoutPlannerResultKind.Ready
                    ? planned.readiness.requestedAmount
                    : null,
            ).toBe(engineAmount);
            expect(
                readiness.kind === PayoutReadinessKind.Eligible
                    ? readiness.requestedAmount
                    : null,
            ).toBe(engineAmount);
            expect(
                documented?.kind === PayoutRequestDecisionKind.Request
                    ? documented.requestAmount
                    : null,
            ).toBe(engineAmount);
        }
    });

    it('covers both verdicts on a later payout of every plan', () => {
        for (const plan of PLANS) {
            const kinds = PAYOUTS.filter(
                ({ payoutsTaken }) => payoutsTaken > 0,
            ).map(({ balance, balanceAtLastPayout, payoutsTaken }) =>
                planPayoutReadiness(
                    plannerInput(plan, {
                        balance: dollars(balance),
                        balanceAtLastPayout: dollars(balanceAtLastPayout ?? 0),
                        payoutsTaken,
                        rulebook: rulebookFor(500),
                    }),
                ),
            );
            expect(kinds.map(({ kind }) => kind)).toEqual([
                PayoutPlannerResultKind.Ready,
                PayoutPlannerResultKind.Blocked,
                PayoutPlannerResultKind.Ready,
            ]);
        }
    });
});

describe('the planner gives no verdict from an assumption', () => {
    it.each(PLANS.map((plan) => [plan.label, plan] as const))(
        'asks for the balance at the last payout from the second payout on: %s',
        (_label, plan) => {
            for (const payoutsTaken of [1, 2]) {
                expect(
                    planPayoutReadiness(plannerInput(plan, { payoutsTaken })),
                ).toEqual({
                    kind: PayoutPlannerResultKind.NeedsInput,
                    missing: [PayoutPlannerMissingInput.BalanceAtLastPayout],
                });
            }
            expect(planPayoutReadiness(plannerInput(plan, {})).kind).toBe(
                PayoutPlannerResultKind.Ready,
            );
        },
    );

    it('asks for the best day instead of calling a consistency rule broken', () => {
        const plan = planOf(FirmId.Apex, 'apex-50000-eod');
        const input = plannerInput(plan, { peak: dollars(54_600) });

        expect(planPayoutReadiness(input)).toEqual({
            kind: PayoutPlannerResultKind.NeedsInput,
            missing: [PayoutPlannerMissingInput.CycleBestDayProfit],
        });
        expect(
            planPayoutReadiness({ ...input, cycleBestDayProfit: dollars(800) })
                .kind,
        ).toBe(PayoutPlannerResultKind.Ready);
        expect(
            planPayoutReadiness({ ...input, cycleBestDayProfit: dollars(4000) })
                .kind,
        ).toBe(PayoutPlannerResultKind.Blocked);
    });

    it('asks for the date a calendar gate counts from', () => {
        const plan = ALL_PLANS.find(
            (candidate) => payoutInputsRead(candidate, 0).firstFundedTradeOn,
        );
        if (plan === undefined) throw new Error('no plan with a calendar gate');
        const first = plannerInput(plan, {});

        expect(planPayoutReadiness(first)).toEqual({
            kind: PayoutPlannerResultKind.NeedsInput,
            missing: [PayoutPlannerMissingInput.FirstFundedTradeOn],
        });
        expect(
            planPayoutReadiness({ ...first, firstFundedTradeOn: '2026-10-01' })
                .kind,
        ).toBe(PayoutPlannerResultKind.Ready);
        expect(planPayoutReadiness({ ...first, payoutsTaken: 1 })).toEqual({
            kind: PayoutPlannerResultKind.NeedsInput,
            missing: [
                PayoutPlannerMissingInput.BalanceAtLastPayout,
                PayoutPlannerMissingInput.LastPayoutOn,
            ],
        });
    });

    it('ignores a balance at the last payout while no payout was taken', () => {
        const [plan] = PLANS;
        if (plan === undefined) throw new Error('no plan');
        const input = plannerInput(plan, {});
        const withStaleBalance = planPayoutReadiness({
            ...input,
            balanceAtLastPayout: dollars(54_600),
        });

        expect(withStaleBalance.kind).toBe(PayoutPlannerResultKind.Ready);
    });
});

describe('payoutPlannerLinkForAccount', () => {
    const [, plan] = PLANS;
    if (plan === undefined) throw new Error('no plan');

    it('opens the planner with the balance at the last payout of the stored account', () => {
        const href = payoutPlannerLinkForAccount(plan, {
            ...snapshotOf({
                balance: 4600,
                balanceAtLastPayout: 3600,
                payoutsTaken: 1,
            }),
            dashboardConvention: DashboardBalanceConvention.ZeroBased,
            highestEodBalance: dollars(5000),
            lastPayoutOn: '2026-12-01',
        });
        const query = new URLSearchParams(href?.split('?', 2)[1]);

        expect(decodePayoutPlannerUrlState(query)).toMatchObject({
            balance: 54_600,
            balanceAtLastPayout: 53_600,
            lastPayoutOn: '2026-12-01',
            payoutsTaken: 1,
            peak: 55_000,
            plan,
            qualifyingDaysSinceLastPayout: 10,
        });
        expect(query.has('ppr')).toBe(false);
    });

    it('offers no link for an evaluation or after a payout that left later', () => {
        const [first] = PAYOUTS;
        if (first === undefined) throw new Error('no case');
        const snapshot = snapshotOf(first);

        expect(
            payoutPlannerLinkForAccount(plan, {
                ...snapshot,
                stage: SizingStage.Eval,
            }),
        ).toBeNull();
        expect(
            payoutPlannerLinkForAccount(plan, {
                ...snapshot,
                pendingPayouts: dollars(500),
            }),
        ).toBeNull();
    });
});
