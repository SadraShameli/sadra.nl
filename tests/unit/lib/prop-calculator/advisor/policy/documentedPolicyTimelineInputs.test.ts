import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
    type AccountState,
    ApexVariant,
    CENTS_PER_DOLLAR,
    CumulativeAmountTrigger,
    type DayPolicy,
    dollars,
    effectivePayoutRequest,
    findFirm,
    FirmId,
    fraction,
    type FundedCycleSnapshot,
    InstrumentSymbol,
    LucidVariant,
    PayoutRequestPolicy,
    type Plan,
    type PlanId,
    points,
    PolicySourceKind,
    PolicyVerification,
    RungSizing,
    serializePlanId,
    SIM_INPUTS_REFUSAL_PREFIX,
    TopStepVariant,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    NO_PERSONAL_CAPS,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';
import {
    applicableTimelineGaps,
    DOCUMENTED_POLICY_TIMELINE_GAPS,
    type DocumentedPolicySpec,
    DocumentedPolicyTimelineGap,
    documentedPolicyTimelineInputs,
    type EnginePolicy,
    LifetimePayoutCapBasis,
    RebuyLagBasis,
    toSimInputs,
} from '~/lib/prop-calculator/advisor/policy';
import { ALL_FIRMS } from '~/lib/prop-calculator/firms';
import { simulatePortfolioTimeline } from '~/lib/prop-calculator/portfolioTimeline';
import {
    LossStreak,
    newPhaseStats,
    runDay,
    TradeTotals,
} from '~/lib/prop-calculator/simulator';

import { ENGINE_TEXT } from '../../../../../stubs/engineText';
import { dayRunOptionsFor } from '../../dayRunOptions';

function registryPlan(id: PlanId): Plan {
    const firm = ALL_FIRMS.find((candidate) => candidate.id === id.firm);
    const plan = firm?.findPlan(id);
    if (!plan) throw new Error(`registry plan ${JSON.stringify(id)} not found`);
    return plan;
}

const lucidDirect = registryPlan({
    accountSize: 50_000,
    firm: FirmId.Lucid,
    variant: LucidVariant.Direct,
});
const apexEod = registryPlan({
    accountSize: 50_000,
    firm: FirmId.Apex,
    variant: ApexVariant.Eod,
});
const apexIntraday = registryPlan({
    accountSize: 50_000,
    firm: FirmId.Apex,
    variant: ApexVariant.Intraday,
});
const topStep = registryPlan({
    accountSize: 50_000,
    firm: FirmId.TopStep,
    variant: TopStepVariant.StandardStandard,
});

const SEED = 42;
const TRIALS = 200;
const HEAVY_TEST_TIMEOUT_MS = 10_000;
const TIMELINE_RUN_TRIALS = 10;
const HORIZON_DAYS = 60;
const EVAL_DAYS = 60;

const POLICY: EnginePolicy = {
    commissionPerRoundTrip: 0,
    fundedHorizonDays: HORIZON_DAYS,
    lifetimePayoutCapBasis: LifetimePayoutCapBasis.LiveTriggersNotChecked,
    lifetimePayoutCapOverride: null,
    payoutRequestOverride: null,
    rebuyLagBasis: RebuyLagBasis.AssumedZero,
    rebuyLagDays: 0,
    retainedCushionRequest: null,
};

function evalDayRisks(
    dayPolicy: DayPolicy | undefined,
    rrRatio: number,
    state: AccountState,
): number[] {
    const computeRisk = dayPolicy?.computeRisk;
    if (dayPolicy === undefined || computeRisk === undefined) {
        throw new Error('expected a computed eval day policy');
    }
    const risks: number[] = [];
    const totals = new TradeTotals();
    const stats = newPhaseStats(
        state.startingBalance,
        totals,
        new LossStreak(totals),
    );
    runDay(
        dayRunOptionsFor(TradingPhase.Eval, {
            commission: dollars(0),
            dayPolicy: {
                ...dayPolicy,
                computeRisk: (current, index, cycle) => {
                    const risk = computeRisk(current, index, cycle);
                    risks.push(risk);
                    return risk;
                },
            },
            plan: apexIntraday,
            positionSizing: null,
            rng: () => 0.99,
            rrRatio,
            rungSizing: RungSizing.CapToCushion,
            state,
            stats,
            winrate: fraction(0.4),
        }),
    );
    return risks;
}

function specOf(
    policy: Partial<EnginePolicy> = {},
    rulebook: RulebookParameters = DEFAULT_RULEBOOK,
): DocumentedPolicySpec {
    return {
        enginePolicy: { ...POLICY, ...policy },
        rulebook,
        run: { maxEvalDays: EVAL_DAYS, seed: SEED, trials: TRIALS },
    };
}

function stubConfirmedTrigger(firmId: FirmId) {
    const firm = findFirm(firmId);
    if (!firm) throw new Error(`firm ${firmId} not registered`);
    vi.spyOn(firm.accountPolicy, 'liveTriggersFor').mockReturnValue([
        new CumulativeAmountTrigger(dollars(1500), {
            fetchedOn: '2026-09-26',
            quote: 'quote',
            sourceKind: PolicySourceKind.LiveFetch,
            url: 'https://example.invalid/rule',
            verification: PolicyVerification.Confirmed,
        }),
    ]);
}

describe('documentedPolicyTimelineInputs (PT-48b, F-148)', () => {
    it('gives the same eval computeRisk values as toSimInputs at trade 0 and after k losses', () => {
        const spec = specOf();
        const simInputs = toSimInputs(apexIntraday, spec);
        const timelineInputs = documentedPolicyTimelineInputs(
            apexIntraday,
            spec,
            1,
        );

        const simRisks = evalDayRisks(
            simInputs.evalDayPolicy,
            simInputs.rrRatio,
            apexIntraday.initialState(),
        );
        const timelineRisks = evalDayRisks(
            timelineInputs.evalDayPolicy,
            timelineInputs.rrRatio,
            apexIntraday.initialState(),
        );

        expect(timelineRisks).toEqual(simRisks);
        expect(timelineRisks).toEqual([400, 600, 900, 100]);
    });

    it('gives the same funded day policy as toSimInputs', () => {
        const spec = specOf();
        const timeline = documentedPolicyTimelineInputs(
            apexIntraday,
            spec,
            1,
        ).fundedDayPolicy;
        const sim = toSimInputs(apexIntraday, spec).fundedDayPolicy;
        const state = apexIntraday.initialState();
        apexIntraday.beginFundedPhase(state);
        const cycle: FundedCycleSnapshot = {
            cycleBestDayProfit: 100,
            dayGateProgress: 3,
            fundedResetsUsed: 0,
            lastPayoutBalance: state.balance,
            payoutsIssued: 0,
        };
        const dayState = { ...state, balance: state.balance + 600 };

        expect(sim?.computeRisk).toBeDefined();
        expect({ ...timeline, computeRisk: undefined }).toEqual({
            ...sim,
            computeRisk: undefined,
        });
        expect(timeline?.computeRisk?.(dayState, 0, cycle)).toBe(
            sim?.computeRisk?.(dayState, 0, cycle),
        );
    });

    it("carries the rulebook retained cushion, effective request and FullRequestOnly (TopStep's $2,000)", () => {
        const spec = specOf();
        const inputs = documentedPolicyTimelineInputs(topStep, spec, 1);

        expect(topStep.resolveRetainedCushion(inputs.minRetainedCushion)).toBe(
            2000,
        );
        expect(inputs.payoutRequestPolicy).toBe(
            PayoutRequestPolicy.FullRequestOnly,
        );
        expect(inputs.payoutRequestSize).toBe(
            effectivePayoutRequest(
                topStep,
                DEFAULT_RULEBOOK.payout.requestCents / CENTS_PER_DOLLAR,
            ),
        );
    });

    it('applies a verified lifetime payout cap override with withMaxLifetimePayouts', () => {
        const inputs = documentedPolicyTimelineInputs(
            lucidDirect,
            specOf({
                lifetimePayoutCapBasis:
                    LifetimePayoutCapBasis.VerifiedCountTrigger,
                lifetimePayoutCapOverride: 3,
            }),
            1,
        );

        expect(inputs.plan).not.toBe(lucidDirect);
        expect(inputs.plan.maxLifetimePayouts).toBe(3);
        expect(inputs.plan.id).toEqual(lucidDirect.id);
    });

    it('keeps the same plan instance without a lifetime cap override', () => {
        expect(documentedPolicyTimelineInputs(apexEod, specOf(), 1).plan).toBe(
            apexEod,
        );
    });

    it('names every EnginePolicy field the timeline cannot honour', () => {
        expect(DOCUMENTED_POLICY_TIMELINE_GAPS).toEqual(
            Object.values(DocumentedPolicyTimelineGap),
        );
        expect(DOCUMENTED_POLICY_TIMELINE_GAPS).toContain(
            DocumentedPolicyTimelineGap.FundedRrDiffersFromStrategyRr,
        );
        expect(DOCUMENTED_POLICY_TIMELINE_GAPS).toContain(
            DocumentedPolicyTimelineGap.IntradayPathStepsPerR,
        );
        expect(DOCUMENTED_POLICY_TIMELINE_GAPS).toContain(
            DocumentedPolicyTimelineGap.RebuyLagDays,
        );
        for (const gap of DOCUMENTED_POLICY_TIMELINE_GAPS) {
            expect(
                ENGINE_TEXT.t(`advisor.policy.timelineGap.${gap}`).length,
            ).toBeGreaterThan(0);
        }
    });

    it('lists no gap for a policy and rulebook the timeline honours in full', () => {
        expect(applicableTimelineGaps(specOf(), apexEod)).toEqual([]);
    });

    it('lists the intraday path steps and the rebuy lag only when the policy sets them', () => {
        expect(
            applicableTimelineGaps(
                specOf({ intradayPathStepsPerR: 10 }),
                apexEod,
            ),
        ).toEqual([DocumentedPolicyTimelineGap.IntradayPathStepsPerR]);
        expect(
            applicableTimelineGaps(
                specOf({
                    rebuyLagBasis: RebuyLagBasis.Measured,
                    rebuyLagDays: 4,
                }),
                apexEod,
            ),
        ).toEqual([DocumentedPolicyTimelineGap.RebuyLagDays]);
    });

    it('lists a funded reward-to-risk that differs from the strategy one, and ignores a float-noise difference', () => {
        const { funded, strategy } = DEFAULT_RULEBOOK;
        const differs = {
            ...DEFAULT_RULEBOOK,
            funded: { ...funded, takeProfitCents: funded.riskCents * 3 },
            strategy: { ...strategy, rr: 1 },
        };
        expect(applicableTimelineGaps(specOf({}, differs), apexEod)).toEqual([
            DocumentedPolicyTimelineGap.FundedRrDiffersFromStrategyRr,
        ]);
        const noise = {
            ...DEFAULT_RULEBOOK,
            strategy: {
                ...strategy,
                rr: funded.takeProfitCents / funded.riskCents + 1e-12,
            },
        };
        expect(applicableTimelineGaps(specOf({}, noise), apexEod)).toEqual([]);
    });

    it.each([
        ['the firm that has one', 0.3, apexEod, true],
        ['another firm', 0.3, topStep, false],
        ['a hazard of zero', 0, apexEod, false],
    ])(
        'says the live money is left out only for its own firm and above zero: %s',
        (_name, hazard, plan, isListed) => {
            const spec = specOf(
                {},
                {
                    ...DEFAULT_RULEBOOK,
                    liveTransfer: {
                        hazardPerPaidPayoutByFirm: { [FirmId.Apex]: hazard },
                    },
                },
            );
            expect(applicableTimelineGaps(spec, plan)).toEqual(
                isListed ? [DocumentedPolicyTimelineGap.LiveAccountMoney] : [],
            );
        },
    );

    it('lists every applicable gap in the declared order', () => {
        stubConfirmedTrigger(FirmId.Apex);
        const { funded, strategy } = DEFAULT_RULEBOOK;
        const differs = {
            ...DEFAULT_RULEBOOK,
            funded: { ...funded, takeProfitCents: funded.riskCents * 3 },
            liveTransfer: {
                hazardPerPaidPayoutByFirm: { [FirmId.Apex]: 0.3 },
            },
            strategy: { ...strategy, rr: 1 },
        };
        expect(
            applicableTimelineGaps(
                specOf(
                    {
                        intradayPathStepsPerR: 10,
                        rebuyLagBasis: RebuyLagBasis.Measured,
                        rebuyLagDays: 4,
                    },
                    differs,
                ),
                apexEod,
            ),
        ).toEqual(DOCUMENTED_POLICY_TIMELINE_GAPS);
    });

    describe('a confirmed cumulative payout trigger (PT-36s, F-145)', () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('is a named gap with its own text, the timeline never ends an account on it', () => {
            expect(DOCUMENTED_POLICY_TIMELINE_GAPS).toContain(
                DocumentedPolicyTimelineGap.CumulativePayoutTrigger,
            );
            const text = ENGINE_TEXT.t(
                `advisor.policy.timelineGap.${DocumentedPolicyTimelineGap.CumulativePayoutTrigger}`,
            );
            expect(text).toContain(
                'Going live after a total of payouts does not count here.',
            );
            expect(text).toContain(
                'Going live after a total of payouts does not count here.',
            );
            expect(text).not.toContain('\u{2014}');
        });

        it('is listed for a plan with a confirmed trigger and absent without one', () => {
            expect(applicableTimelineGaps(specOf(), apexEod)).toEqual([]);
            stubConfirmedTrigger(FirmId.Apex);
            expect(applicableTimelineGaps(specOf(), apexEod)).toEqual([
                DocumentedPolicyTimelineGap.CumulativePayoutTrigger,
            ]);
        });

        it('is not listed for a plan of a firm that has none while another firm has one', () => {
            stubConfirmedTrigger(FirmId.Apex);
            expect(applicableTimelineGaps(specOf(), topStep)).toEqual([]);
        });

        it('does not claim a trigger the firm pages disagree on', () => {
            const firm = findFirm(FirmId.Apex);
            if (!firm) throw new Error('Apex not registered');
            vi.spyOn(firm.accountPolicy, 'liveTriggersFor').mockReturnValue([
                new CumulativeAmountTrigger(dollars(1500), {
                    conflicting: {
                        fetchedOn: '2026-09-26',
                        quote: 'other',
                        sourceKind: PolicySourceKind.LiveFetch,
                        url: 'https://example.invalid/other',
                    },
                    fetchedOn: '2026-09-26',
                    quote: 'quote',
                    sourceKind: PolicySourceKind.LiveFetch,
                    url: 'https://example.invalid/rule',
                    verification: PolicyVerification.Conflict,
                }),
            ]);
            expect(applicableTimelineGaps(specOf(), apexEod)).toEqual([]);
        });
    });

    it(
        'runs simulatePortfolioTimeline on the built inputs without error',
        () => {
            const spec = specOf();
            const inputs = documentedPolicyTimelineInputs(
                apexEod,
                { ...spec, run: { ...spec.run, trials: TIMELINE_RUN_TRIALS } },
                3,
            );

            expect(inputs.trials).toBe(TIMELINE_RUN_TRIALS);
            expect(() => simulatePortfolioTimeline(inputs)).not.toThrow();
        },
        HEAVY_TEST_TIMEOUT_MS,
    );

    it('throws on a plan serial mismatch', () => {
        expect(() =>
            documentedPolicyTimelineInputs(
                apexEod,
                {
                    ...specOf(),
                    planSerial: serializePlanId(apexIntraday.id),
                },
                1,
            ),
        ).toThrow(/apex-50000-intraday/);
    });
});

function cappedSpec(
    maxRiskPerTrade: ReturnType<typeof dollars>,
    sizing: Partial<EnginePolicy> = {},
) {
    return specOf({
        ...sizing,
        personalCaps: { ...NO_PERSONAL_CAPS, maxRiskPerTrade },
    });
}

describe('documentedPolicyTimelineInputs sizes the funded phase at the personal max risk (PT-68g, F-V16)', () => {
    it('sets the timeline risk per trade to the capped funded risk, the same one toSimInputs simulates', () => {
        const spec = cappedSpec(dollars(100));
        const timeline = documentedPolicyTimelineInputs(apexEod, spec, 1);

        expect(timeline.riskPerTrade).toBe(100);
        expect(timeline.riskPerTrade).toBe(
            toSimInputs(apexEod, spec).riskPerTrade,
        );
    });

    it('keeps the rulebook funded risk when no personal cap is set or the cap sits above it', () => {
        const plain = documentedPolicyTimelineInputs(apexEod, specOf(), 1);
        const loose = documentedPolicyTimelineInputs(
            apexEod,
            cappedSpec(dollars(5000)),
            1,
        );
        const rulebookRisk =
            DEFAULT_RULEBOOK.funded.riskCents / CENTS_PER_DOLLAR;

        expect(plain.riskPerTrade).toBe(rulebookRisk);
        expect(loose.riskPerTrade).toBe(rulebookRisk);
    });

    it('refuses a personal max risk of $30 at a $40 one-contract stop with the reason the simulator gives', () => {
        const spec = cappedSpec(dollars(30), {
            instrument: InstrumentSymbol.MNQ,
            stopPoints: points(20),
        });
        let simulatorReason = '';
        try {
            toSimInputs(apexEod, spec);
        } catch (error) {
            simulatorReason = error instanceof Error ? error.message : '';
        }
        const build = () => documentedPolicyTimelineInputs(apexEod, spec, 1);

        expect(simulatorReason.startsWith(SIM_INPUTS_REFUSAL_PREFIX)).toBe(
            true,
        );
        expect(build).toThrow(simulatorReason);
    });

    it('still builds the timeline when the capped risk places at least one contract at the stop', () => {
        const spec = cappedSpec(dollars(40), {
            instrument: InstrumentSymbol.MNQ,
            stopPoints: points(20),
        });

        expect(
            documentedPolicyTimelineInputs(apexEod, spec, 1).riskPerTrade,
        ).toBe(40);
    });
});

describe('the timeline inputs size the funded risk through the shared helper (PT-68g)', () => {
    it('reads the funded risk from documentedSizedFundedRisk, never from the rulebook cents directly', () => {
        const source = readFileSync(
            path.join(
                process.cwd(),
                'src',
                'lib',
                'prop-calculator',
                'advisor',
                'policy',
                'documentedPolicyTimelineInputs.ts',
            ),
            'utf8',
        );

        expect(source).toContain('documentedSizedFundedRisk(');
        expect(source).not.toContain('CENTS_PER_DOLLAR');
    });
});
