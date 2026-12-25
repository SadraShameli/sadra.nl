import { beforeAll, describe, expect, it } from 'vitest';

import { joinedPayoutPath } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerModel';
import {
    type OverviewOutcome,
    OverviewOutcomeKind,
    overviewOutcomeOf,
    overviewRequestKey,
    OverviewRequestKind,
    overviewRequestsFor,
    type ValueChainFigures,
    type ValueChainStepFigures,
    ValueChainStepOutcomeKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { payoutPathItemsOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/payoutPathItems';
import {
    ChainPositionViewKind,
    chainPositionViewOf,
    fromStateDetailRequestsOf,
    RetireViewKind,
    retireViewOf,
    valueChainPositionOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/fromStateDetail';
import { uniformSlotEngine } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/engineSlot';
import { type PersonalRules, usdCents } from '~/lib/prop-accounts';
import {
    type Dollars,
    dollars,
    findFirm,
    FirmId,
    LucidVariant,
    NO_PLAN_OPT_INS,
    type Plan,
    serializePlanId,
    TopStepVariant,
} from '~/lib/prop-calculator';
import {
    AccountReconstruction,
    type AccountSnapshotInput,
    DashboardBalanceConvention,
    DEFAULT_RULEBOOK,
    NO_PENDING_PAYOUT_COUNTS,
    payoutPath,
    RebuyLagBasis,
    ReconstructedLiveKind,
    resolveDocumentedPayoutRequestSize,
    resolveDocumentedRetainedCushion,
    SizingStage,
    StartBasis,
} from '~/lib/prop-calculator/advisor';
import {
    MilestoneKind,
    RetireComparisonBasis,
    RetireComparisonReason,
    type RetireComparisonResult,
    RetireComparisonVerdict,
    SessionReasonKind,
    type ValueAssumption,
    ValueAssumptionKind,
    valueAssumptionText,
    ValueChainStepKind,
    ValueResultKind,
} from '~/lib/prop-calculator/advisor/value';

import { ACCOUNT_DETAIL_TEXT } from '../../../../../stubs/accountDetailText';
import { ENGINE_TEXT } from '../../../../../stubs/engineText';
import { TOOL_PAGES_TEXT } from '../../../../../stubs/toolPagesText';

const FROM_STATE_PERSONAL_RULES_NOTE =
    'Your own limits for this account are counted.';

function topStep(): Plan {
    const plan = findFirm(FirmId.TopStep)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.TopStep,
        variant: TopStepVariant.StandardStandard,
    });
    if (!plan) throw new Error('TopStep 50K plan missing');
    return plan;
}

const PLAN = topStep();

const FUNDED: AccountSnapshotInput = {
    asOf: '2026-03-02',
    balance: dollars(52_000),
    dashboardConvention: DashboardBalanceConvention.Nominal,
    firstFundedTradeOn: '2026-01-05',
    highestEodBalance: dollars(52_000),
    highestIntradayBalance: dollars(52_000),
    payoutsTaken: 0,
    stage: SizingStage.Funded,
    tradingDays: 12,
};

function requestsFor(
    input: AccountSnapshotInput,
    measuredRebuyLag: null | { days: number; samples: number } = null,
    personalRules: null | PersonalRules = null,
    personalMaxRiskPerTrade: Dollars | null = null,
) {
    return fromStateDetailRequestsOf({
        input,
        measuredRebuyLag,
        pendingPayoutCounts: NO_PENDING_PAYOUT_COUNTS,
        personalMaxRiskPerTrade,
        personalRules,
        plan: PLAN,
        rulebook: DEFAULT_RULEBOOK,
    });
}

const HEAVY_TEST_TIMEOUT_MS = 10_000;
const WARM_UP_TRIALS = 1;

beforeAll(() => {
    const requests = requestsFor(FUNDED);
    if (requests === null) throw new Error('no requests');
    for (const request of [requests.account, requests.chain]) {
        overviewOutcomeOf({
            ...request,
            spec: {
                ...request.spec,
                run: { ...request.spec.run, trials: WARM_UP_TRIALS },
            },
        });
    }
});

const LIMIT_RULES: PersonalRules = {
    dailyLossLimitCents: usdCents(30_000),
    dailyProfitCapCents: usdCents(50_000),
    maxTradesPerDay: 2,
};

const PERSONAL_RULES: PersonalRules = {
    payoutRequestOverrideCents: usdCents(40_000),
    retainedCushionCents: usdCents(900_000),
};

const RETIRE_RESULT: RetireComparisonResult = {
    basis: RetireComparisonBasis.Simulator,
    keepRate: { standardError: 0.4, value: 12.345 },
    reason: RetireComparisonReason.NotCapacityBound,
    remainingDays: 200,
    switchCost: 150,
    switchRate: { standardError: 0.6, value: 14.2 },
    verdict: RetireComparisonVerdict.Keep,
};

function chainOutcomeOf(
    key: string,
    chain: string | ValueChainFigures,
): OverviewOutcome {
    return typeof chain === 'string'
        ? { key, kind: OverviewOutcomeKind.Failed, reason: chain }
        : {
              key,
              kind: OverviewOutcomeKind.Succeeded,
              result: {
                  figures: chain,
                  kind: OverviewRequestKind.ValueChain,
              },
          };
}

function chainPositionViewFor(chain: null | string | ValueChainFigures) {
    const requests = requestsFor(FUNDED);
    if (requests === null) throw new Error('no requests');
    const accountKey = overviewRequestKey(requests.account);
    const accountOutcome: OverviewOutcome = {
        key: accountKey,
        kind: OverviewOutcomeKind.Succeeded,
        result: {
            figures: {
                milestone: {
                    debited: 500,
                    kind: MilestoneKind.Funded,
                    received: 400,
                    unmetGates: [],
                    value: {
                        kind: ValueChainStepOutcomeKind.Value,
                        value: valueOf(900 + 100),
                    },
                },
                nextPayout: null,
                stage: SizingStage.Funded,
                startBasis: StartBasis.FromState,
                trials: 2000,
                valueNow: valueOf(900),
            },
            kind: OverviewRequestKind.AccountFromState,
        },
    };
    const chainKey = overviewRequestKey(requests.chain);
    const outcomes = new Map<string, OverviewOutcome>(
        chain === null
            ? [[accountKey, accountOutcome]]
            : [
                  [accountKey, accountOutcome],
                  [chainKey, chainOutcomeOf(chainKey, chain)],
              ],
    );
    return chainPositionViewOf(
        TOOL_PAGES_TEXT,
        ENGINE_TEXT,
        { ...uniformSlotEngine(null), outcomes },
        requests,
    );
}

function engineWith(
    outcome: OverviewOutcome | undefined,
    failure: null | string = null,
) {
    const outcomes = new Map<string, OverviewOutcome>();
    if (outcome !== undefined) outcomes.set(outcome.key, outcome);
    return { ...uniformSlotEngine(failure), outcomes };
}

function retireRequest() {
    const requests = requestsFor(FUNDED);
    if (requests === null) throw new Error('no requests');
    return requests.retire;
}

function valueOf(creditFree: number) {
    return {
        creditFree: { standardError: 5, value: creditFree },
        creditInclusive: { standardError: 5, value: creditFree + 10 },
        kind: ValueResultKind.Value as const,
        seed: 42,
        trials: 2000,
    };
}

describe('fromStateDetailRequestsOf (PT-37, F-87)', () => {
    it('builds an account-from-state, a retire-comparison and a fresh value-chain request from the reconstruction input, with only the spec', () => {
        const requests = requestsFor(FUNDED);
        expect(requests).not.toBeNull();
        expect(requests?.account.kind).toBe(
            OverviewRequestKind.AccountFromState,
        );
        expect(requests?.retire.kind).toBe(
            OverviewRequestKind.RetireComparison,
        );
        expect(requests?.chain.kind).toBe(OverviewRequestKind.ValueChain);
        expect(requests?.chain.account).toBeUndefined();
        expect(requests?.chain.spec).toEqual(requests?.account.spec);
        if (requests === null) throw new Error('no requests');
        expect(requests.account.account).toEqual(FUNDED);
        expect(requests.retire.account).toEqual(FUNDED);
        expect(requests.account.spec.start).toBeUndefined();
        expect(structuredClone(requests)).toEqual(requests);
        expect(overviewRequestKey(requests.account)).not.toBe(
            overviewRequestKey(requests.retire),
        );
    });

    it('uses the same documented spec as the fresh documented run of the plan', () => {
        const requests = requestsFor(FUNDED);
        const [documented] = overviewRequestsFor(
            [
                {
                    firmId: FirmId.TopStep,
                    measuredRebuyLag: null,
                    optIns: NO_PLAN_OPT_INS,
                    planSerial: serializePlanId(PLAN.id),
                },
            ],
            DEFAULT_RULEBOOK,
        );
        expect(requests?.account.spec).toEqual(documented?.spec);
    });

    it('carries the measured rebuy lag into the engine policy', () => {
        const requests = requestsFor(FUNDED, { days: 6, samples: 4 });
        expect(requests?.account.spec.enginePolicy.rebuyLagDays).toBe(6);
        expect(requests?.account.spec.enginePolicy.rebuyLagBasis).toBe(
            RebuyLagBasis.Measured,
        );
    });

    it('carries the personal payout override and retained cushion into the account, value chain and retire requests (PT-68c, PT-67e, PT-68g)', () => {
        const plain = requestsFor(FUNDED);
        const personal = requestsFor(FUNDED, null, PERSONAL_RULES);
        if (plain === null || personal === null) throw new Error('no requests');
        expect(personal.account.spec.enginePolicy.payoutRequestOverride).toBe(
            400,
        );
        expect(
            personal.account.spec.enginePolicy.retainedCushionRequest,
        ).toBeGreaterThanOrEqual(9000);
        expect(plain.account.spec.enginePolicy.payoutRequestOverride).not.toBe(
            400,
        );
        expect(overviewRequestKey(personal.account)).not.toBe(
            overviewRequestKey(plain.account),
        );
        expect(personal.retire.spec.enginePolicy.payoutRequestOverride).toBe(
            400,
        );
        expect(
            personal.retire.spec.enginePolicy.retainedCushionRequest,
        ).toBeGreaterThanOrEqual(9000);
        expect(overviewRequestKey(personal.retire)).not.toBe(
            overviewRequestKey(plain.retire),
        );
        expect(personal.chain.spec.enginePolicy.payoutRequestOverride).toBe(
            400,
        );
        expect(
            personal.chain.spec.enginePolicy.retainedCushionRequest,
        ).toBeGreaterThanOrEqual(9000);
        expect(personal.chain.spec).toEqual(personal.account.spec);
        expect(personal.chain.account).toBeUndefined();
        expect(overviewRequestKey(personal.chain)).not.toBe(
            overviewRequestKey(plain.chain),
        );
    });

    it(
        'builds the chain assumptions on the personal basis when personal rules are set, and on the rulebook basis when they are not',
        () => {
            const eligibleAssumptionsOf = (
                requests: ReturnType<typeof requestsFor>,
            ): readonly string[] => {
                if (requests === null) throw new Error('no requests');
                const outcome = overviewOutcomeOf({
                    ...requests.chain,
                    spec: {
                        ...requests.chain.spec,
                        run: { ...requests.chain.spec.run, trials: 20 },
                    },
                });
                if (
                    outcome.kind !== OverviewOutcomeKind.Succeeded ||
                    outcome.result.kind !== OverviewRequestKind.ValueChain
                ) {
                    throw new Error('expected a value chain result');
                }
                const eligible = outcome.result.figures.steps.find(
                    (step) =>
                        step.kind === ValueChainStepKind.FirstPayoutEligible,
                );
                if (eligible === undefined) throw new Error('no eligible step');
                return eligible.assumptions.map((assumption) =>
                    valueAssumptionText(ENGINE_TEXT, assumption),
                );
            };
            const personal = eligibleAssumptionsOf(
                requestsFor(FUNDED, null, PERSONAL_RULES),
            );
            const plain = eligibleAssumptionsOf(requestsFor(FUNDED));
            expect(personal.join('\n')).toContain('Payouts of');
            expect(personal.join('\n')).toContain('your own choice');
            expect(plain.join('\n')).toContain('Payouts of');
            expect(plain.join('\n')).not.toContain('your own choice');
        },
        HEAVY_TEST_TIMEOUT_MS,
    );

    it('asks for nothing for an account that is already live: there is no live from-state model', () => {
        expect(requestsFor({ ...FUNDED, stage: SizingStage.Live })).toBeNull();
    });
});

describe('fromStateDetailRequestsOf carries the pending payout counts (PT-36p, F-145)', () => {
    const COUNTS = {
        otherAccountsPendingPayoutCount: 3,
        pendingPayoutCount: 2,
    };

    it('puts them on the account and the retire requests', () => {
        const built = fromStateDetailRequestsOf({
            input: FUNDED,
            measuredRebuyLag: null,
            pendingPayoutCounts: COUNTS,
            personalMaxRiskPerTrade: null,
            personalRules: null,
            plan: PLAN,
            rulebook: DEFAULT_RULEBOOK,
        });
        expect(built?.account.pendingPayoutCounts).toEqual(COUNTS);
        expect(built?.retire.pendingPayoutCounts).toEqual(COUNTS);
    });

    it('keys the requests by their counts', () => {
        const withCounts = fromStateDetailRequestsOf({
            input: FUNDED,
            measuredRebuyLag: null,
            pendingPayoutCounts: COUNTS,
            personalMaxRiskPerTrade: null,
            personalRules: null,
            plan: PLAN,
            rulebook: DEFAULT_RULEBOOK,
        });
        const without = fromStateDetailRequestsOf({
            input: FUNDED,
            measuredRebuyLag: null,
            pendingPayoutCounts: NO_PENDING_PAYOUT_COUNTS,
            personalMaxRiskPerTrade: null,
            personalRules: null,
            plan: PLAN,
            rulebook: DEFAULT_RULEBOOK,
        });
        if (withCounts === null || without === null) {
            throw new Error('expected both detail requests');
        }
        expect(overviewRequestKey(withCounts.retire)).not.toBe(
            overviewRequestKey(without.retire),
        );
    });
});

describe('fromStateDetailRequestsOf carries the personal max risk (PT-68g, F-V16)', () => {
    it('puts the personal max risk of the account on the from-state request and on the chain request', () => {
        const requests = requestsFor(FUNDED, null, null, dollars(100));
        if (requests === null) throw new Error('no requests');

        expect(
            requests.account.spec.enginePolicy.personalCaps?.maxRiskPerTrade,
        ).toBe(100);
        expect(
            requests.chain.spec.enginePolicy.personalCaps?.maxRiskPerTrade,
        ).toBe(100);
        expect(requests.chain.spec).toEqual(requests.account.spec);
    });

    it('puts the personal limits on the retire request, so the fresh-account side runs at the same max risk, trades cap and daily limits', () => {
        const requests = requestsFor(FUNDED, null, LIMIT_RULES, dollars(100));
        if (requests === null) throw new Error('no requests');
        const { enginePolicy } = requests.retire.spec;

        expect(enginePolicy.personalCaps).toEqual({
            dailyProfitCap: 500,
            maxRiskPerTrade: 100,
            maxTradesPerDay: 2,
        });
        expect(enginePolicy.personalDll).toBe(300);
        expect(requests.retire.spec).toEqual(requests.account.spec);
    });

    it('leaves both requests without personal caps when the account sets no max risk', () => {
        const requests = requestsFor(FUNDED);
        if (requests === null) throw new Error('no requests');

        expect(requests.account.spec.enginePolicy).not.toHaveProperty(
            'personalCaps',
        );
        expect(requests.chain.spec.enginePolicy).not.toHaveProperty(
            'personalCaps',
        );
        expect(requests.retire.spec.enginePolicy).not.toHaveProperty(
            'personalCaps',
        );
    });
});

const PROJECTION_TRIALS = 20;
const MIN_PAYING_TRIALS = 10;
const PROJECTION_HORIZON_DAYS = 90;

function projectionOf(rules: null | PersonalRules) {
    const requests = requestsFor(FUNDED, null, rules);
    if (requests === null) throw new Error('no requests');
    const outcome = overviewOutcomeOf({
        ...requests.account,
        spec: {
            ...requests.account.spec,
            enginePolicy: {
                ...requests.account.spec.enginePolicy,
                fundedHorizonDays: PROJECTION_HORIZON_DAYS,
            },
            run: {
                ...requests.account.spec.run,
                trials: PROJECTION_TRIALS,
            },
        },
    });
    if (
        outcome.kind !== OverviewOutcomeKind.Succeeded ||
        outcome.result.kind !== OverviewRequestKind.AccountFromState ||
        outcome.result.figures.nextPayout === null
    ) {
        throw new Error('expected a next payout projection');
    }
    return outcome.result.figures.nextPayout;
}

describe('the from-state next payout projection applies the personal daily loss limit (PT-68g)', () => {
    it(
        'gives a different projection with a tight personal daily loss limit than without one',
        () => {
            const without = projectionOf(null);
            const tight = projectionOf({ dailyLossLimitCents: usdCents(6000) });
            const gap =
                tight.expectedSessionDaysToFirstPayout.value -
                without.expectedSessionDaysToFirstPayout.value;
            const tightError =
                tight.expectedSessionDaysToFirstPayout.standardError;
            const withoutError =
                without.expectedSessionDaysToFirstPayout.standardError;
            if (tightError === null || withoutError === null) {
                throw new Error(
                    'expected a standard error on both projections',
                );
            }
            const combinedStandardError = Math.hypot(tightError, withoutError);

            expect(tight.payingTrials).toBeGreaterThanOrEqual(
                MIN_PAYING_TRIALS,
            );
            expect(without.payingTrials).toBeGreaterThanOrEqual(
                MIN_PAYING_TRIALS,
            );
            expect(gap).toBeGreaterThan(3 * combinedStandardError);
        },
        HEAVY_TEST_TIMEOUT_MS,
    );

    it('does not tell the trader that the next payout projection ignores the daily loss limit or the daily profit cap', () => {
        expect(FROM_STATE_PERSONAL_RULES_NOTE).not.toMatch(/does not apply/i);
        expect(FROM_STATE_PERSONAL_RULES_NOTE).toContain(
            'Your own limits for this account are counted.',
        );
        expect(FROM_STATE_PERSONAL_RULES_NOTE).toContain(
            'Your own limits for this account are counted.',
        );
    });
});

describe('payoutPathItemsOf (PT-37)', () => {
    it('lists the payout path steps of a funded account at the documented request and retained cushion, what is still open first', () => {
        const requests = requestsFor(FUNDED);
        if (requests === null) throw new Error('no requests');
        const account = AccountReconstruction.rebuild(
            FUNDED,
            PLAN,
            null,
            NO_PENDING_PAYOUT_COUNTS,
            DEFAULT_RULEBOOK.live.cushionPercent,
        );
        if (
            account.kind === ReconstructedLiveKind.Live ||
            account.fundedTracker === null
        ) {
            throw new Error('expected a funded-account');
        }
        const { spec } = requests.account;
        const expected = joinedPayoutPath(
            payoutPath(
                account.state,
                account.plan,
                account.fundedTracker,
                resolveDocumentedRetainedCushion(
                    spec.enginePolicy,
                    spec.rulebook.payout,
                ),
                resolveDocumentedPayoutRequestSize(
                    account.plan,
                    spec.enginePolicy,
                    spec.rulebook.payout,
                ),
            ),
        );
        const items = payoutPathItemsOf(TOOL_PAGES_TEXT, account, spec);
        expect(items).toHaveLength(expected.length);
        expect(expected.length).toBeGreaterThan(0);
        expect(items.map(({ isMet }) => isMet)).toEqual(
            expected
                .map(({ satisfied }) => satisfied)
                .toSorted((a, b) => Number(a) - Number(b)),
        );
    });

    it('names one amount on the account page, after which the payout is possible', () => {
        const plan = findFirm(FirmId.Lucid)?.findPlan({
            accountSize: 50_000,
            firm: FirmId.Lucid,
            variant: LucidVariant.Pro,
        });
        if (plan === undefined) throw new Error('no plan');
        const requests = requestsFor(FUNDED);
        if (requests === null) throw new Error('no requests');
        const openAt = (balance: number) =>
            payoutPathItemsOf(
                TOOL_PAGES_TEXT,
                AccountReconstruction.rebuild(
                    {
                        ...FUNDED,
                        balance: dollars(balance),
                        cycleBestDayProfit: dollars(100),
                        highestEodBalance: dollars(balance),
                        highestIntradayBalance: dollars(balance),
                        qualifyingDaysSinceLastPayout: 20,
                    },
                    plan,
                    null,
                    NO_PENDING_PAYOUT_COUNTS,
                    DEFAULT_RULEBOOK.live.cushionPercent,
                ),
                requests.account.spec,
            )
                .filter(({ isMet }) => !isMet)
                .map(({ text }) => text);

        expect(openAt(50_300)).toEqual([
            'The profit is still too low for a payout: $2,300 more needed, at most $1,040 on one day.',
        ]);
        expect(openAt(52_600)).toEqual([]);
    });

    it('has no payout path for an eval account', () => {
        const evalInput: AccountSnapshotInput = {
            ...FUNDED,
            balance: dollars(50_800),
            highestEodBalance: dollars(50_800),
            highestIntradayBalance: dollars(50_800),
            stage: SizingStage.Eval,
        };
        const requests = requestsFor(evalInput);
        if (requests === null) throw new Error('no requests');
        const account = AccountReconstruction.rebuild(
            evalInput,
            PLAN,
            null,
            NO_PENDING_PAYOUT_COUNTS,
            DEFAULT_RULEBOOK.live.cushionPercent,
        );
        expect(
            payoutPathItemsOf(TOOL_PAGES_TEXT, account, requests.account.spec),
        ).toEqual([]);
    });
});

describe('retireViewOf (PT-37, QV-19 information)', () => {
    it('is pending until the engine answers, and failed when the engine failed', () => {
        expect(
            retireViewOf(
                ACCOUNT_DETAIL_TEXT,
                ENGINE_TEXT,
                engineWith(undefined),
                retireRequest(),
            ),
        ).toEqual({
            kind: RetireViewKind.Pending,
        });
        expect(
            retireViewOf(
                ACCOUNT_DETAIL_TEXT,
                ENGINE_TEXT,
                engineWith(undefined, 'workers are down'),
                retireRequest(),
            ),
        ).toEqual({ kind: RetireViewKind.Failed, reason: 'workers are down' });
    });

    it('turns a refused run into a typed refused view with the engine text', () => {
        const request = retireRequest();
        const outcome: OverviewOutcome = {
            key: overviewRequestKey(request),
            kind: OverviewOutcomeKind.Failed,
            reason: 'the stop is too wide',
        };
        expect(
            retireViewOf(
                ACCOUNT_DETAIL_TEXT,
                ENGINE_TEXT,
                engineWith(outcome),
                request,
            ),
        ).toEqual({
            kind: RetireViewKind.Refused,
            reason: 'the stop is too wide',
        });
    });

    it('states the comparison as information with both rates, the switch cost, the basis and the reason', () => {
        const request = retireRequest();
        const outcome: OverviewOutcome = {
            key: overviewRequestKey(request),
            kind: OverviewOutcomeKind.Succeeded,
            result: {
                figures: RETIRE_RESULT,
                kind: OverviewRequestKind.RetireComparison,
            },
        };
        const view = retireViewOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            engineWith(outcome),
            request,
        );
        if (view.kind !== RetireViewKind.Ready)
            throw new Error('expected ready');
        expect(view.model.keepRate).toEqual({
            amount: '$12.35',
            margin: 'per day, ± $0.40',
        });
        expect(view.model.switchRate).toEqual({
            amount: '$14.20',
            margin: 'per day, ± $0.60',
        });
        expect(view.model.switchCost).toBe('$150');
        expect(view.model.remainingDays).toBe('200 days');
        expect(view.model.verdict.toLowerCase()).toContain('keep');
        expect(view.model.comparedWith.toLowerCase()).toContain(
            'a new account on the same plan',
        );
        expect(view.model.reason).not.toBeNull();
        expect(view.model.comparedWith.toLowerCase()).toContain(
            'this is information, not advice',
        );
    });

    it('does not claim account slots are not scarce or that keeping costs nothing: capacity is not tracked, so the text says the comparison cannot recommend switching', () => {
        const request = retireRequest();
        const outcome: OverviewOutcome = {
            key: overviewRequestKey(request),
            kind: OverviewOutcomeKind.Succeeded,
            result: {
                figures: RETIRE_RESULT,
                kind: OverviewRequestKind.RetireComparison,
            },
        };
        const view = retireViewOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            engineWith(outcome),
            request,
        );
        if (view.kind !== RetireViewKind.Ready)
            throw new Error('expected ready');
        expect(view.model.reason).toBe(
            'A new account may be better, but you can also have both.',
        );
        expect(view.model.reason).not.toContain('costs nothing');
    });

    it('says a fresh account would beat keeping this one only when the engine says so', () => {
        const request = retireRequest();
        const outcome: OverviewOutcome = {
            key: overviewRequestKey(request),
            kind: OverviewOutcomeKind.Succeeded,
            result: {
                figures: {
                    ...RETIRE_RESULT,
                    reason: null,
                    verdict: RetireComparisonVerdict.SwitchBeatsKeep,
                },
                kind: OverviewRequestKind.RetireComparison,
            },
        };
        const view = retireViewOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            engineWith(outcome),
            request,
        );
        if (view.kind !== RetireViewKind.Ready)
            throw new Error('expected ready');
        expect(view.model.verdict.toLowerCase()).toContain(
            'a new account would earn more',
        );
        expect(view.model.reason).toBeNull();
    });
});

describe('valueChainPositionOf (PT-37, F-V18)', () => {
    function step(
        kind: ValueChainStepKind,
        creditFree: number,
    ): ValueChainStepFigures {
        return {
            assumptions: [],
            kind,
            outcome: {
                kind: ValueChainStepOutcomeKind.Value,
                value: valueOf(creditFree),
            },
        };
    }

    const chain: ValueChainFigures = {
        steps: [
            step(ValueChainStepKind.EvalStart, 400),
            step(ValueChainStepKind.FreshFunded, 1200),
            step(ValueChainStepKind.FirstPayoutEligible, 2200),
            step(ValueChainStepKind.PostFirstPayout, 2600),
        ],
        trials: 2000,
    };

    it('places the account between the chain steps it is worth more and less than, by credit-free value', () => {
        const position = valueChainPositionOf(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            valueOf(1800),
            chain,
        );
        expect(position.steps.map(({ label }) => label)).toEqual([
            'New eval',
            'New funded account',
            null,
            'First payout ready',
            'After the first payout',
        ]);
        expect(position.unavailable).toEqual([]);
    });

    it('puts an account worth more than every step above all of them', () => {
        const position = valueChainPositionOf(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            valueOf(5000),
            chain,
        );
        expect(position.steps).toHaveLength(5);
        expect(position.steps.at(-1)?.isAccount).toBe(true);
    });

    it('lists a step the engine could not start from as unavailable with its reason, never among the steps', () => {
        const position = valueChainPositionOf(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            valueOf(1800),
            {
                ...chain,
                steps: [
                    ...chain.steps.slice(0, 3),
                    {
                        assumptions: [],
                        kind: ValueChainStepKind.PostFirstPayout,
                        outcome: {
                            kind: ValueChainStepOutcomeKind.Unavailable,
                            reason: 'the funded account is already busted',
                        },
                    },
                ],
            },
        );
        expect(position.unavailable).toEqual([
            {
                reason: 'the funded account is already busted',
                step: 'After the first payout',
            },
        ]);
        expect(position.steps.map(({ label }) => label)).not.toContain(
            'After the first payout',
        );
    });
});

function chainWith(eligible: null | ValueChainStepFigures): ValueChainFigures {
    const evalStart: ValueChainStepFigures = {
        assumptions: [{ kind: ValueAssumptionKind.OneTradePerSession }],
        kind: ValueChainStepKind.EvalStart,
        outcome: {
            kind: ValueChainStepOutcomeKind.Value,
            value: valueOf(400),
        },
    };
    return {
        steps: eligible === null ? [evalStart] : [evalStart, eligible],
        trials: 2000,
    };
}

describe('the first payout eligible assumptions on the chain position (PT-67e, F-V17)', () => {
    const ELIGIBLE_ASSUMPTIONS: readonly ValueAssumption[] = [
        {
            kind: ValueAssumptionKind.EqualSessions,
            reasons: [{ kind: SessionReasonKind.DayGate, sessions: 5 }],
            sessions: 5,
        },
        { kind: ValueAssumptionKind.OneTradePerSession },
    ];

    it('lists the eligible step assumptions under the step label, as the tools card does', () => {
        const position = valueChainPositionOf(
            TOOL_PAGES_TEXT,
            ENGINE_TEXT,
            valueOf(1800),
            chainWith({
                assumptions: ELIGIBLE_ASSUMPTIONS,
                kind: ValueChainStepKind.FirstPayoutEligible,
                outcome: {
                    kind: ValueChainStepOutcomeKind.Value,
                    value: valueOf(2200),
                },
            }),
        );
        expect(position.eligibleAssumptions).toEqual({
            heading: 'How this is calculated: First payout ready',
            lines: [
                '5 days with the same profit: the plan asks for 5 days before a payout',
                'One trade per day until the first payout',
            ],
        });
    });

    it('shows no assumptions for the eligible step when it failed, and none for the other steps', () => {
        expect(
            valueChainPositionOf(
                TOOL_PAGES_TEXT,
                ENGINE_TEXT,
                valueOf(1800),
                chainWith({
                    assumptions: [],
                    kind: ValueChainStepKind.FirstPayoutEligible,
                    outcome: {
                        kind: ValueChainStepOutcomeKind.Unavailable,
                        reason: 'no first-payout-eligible-account',
                    },
                }),
            ).eligibleAssumptions,
        ).toBeNull();
        expect(
            valueChainPositionOf(
                TOOL_PAGES_TEXT,
                ENGINE_TEXT,
                valueOf(1800),
                chainWith(null),
            ).eligibleAssumptions,
        ).toBeNull();
    });
});

describe('chainPositionViewOf (PT-37, F-V18)', () => {
    const chain: ValueChainFigures = {
        steps: [
            ValueChainStepKind.EvalStart,
            ValueChainStepKind.FreshFunded,
        ].map((kind, index) => ({
            assumptions: [],
            kind,
            outcome: {
                kind: ValueChainStepOutcomeKind.Value as const,
                value: valueOf(400 + index * 800),
            },
        })),
        trials: 2000,
    };

    it('is pending until both the account and the chain have answered', () => {
        expect(chainPositionViewFor(null)).toEqual({
            kind: ChainPositionViewKind.Pending,
        });
    });

    it('places the account value among the chain steps when both answered', () => {
        const view = chainPositionViewFor(chain);
        if (view.kind !== ChainPositionViewKind.Ready) {
            throw new Error('expected ready');
        }
        expect(view.model.steps.map(({ label }) => label)).toEqual([
            'New eval',
            null,
            'New funded account',
        ]);
    });

    it('is unavailable with the engine text when the chain run was refused', () => {
        expect(chainPositionViewFor('the stop is too wide')).toEqual({
            kind: ChainPositionViewKind.Unavailable,
            reason: 'the stop is too wide',
        });
    });
});
