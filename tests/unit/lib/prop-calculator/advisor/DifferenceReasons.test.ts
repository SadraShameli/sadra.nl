import { describe, expect, it } from 'vitest';

import { englishMessages } from '~/lib/i18n/messages/en';
import { dollars } from '~/lib/prop-calculator';
import {
    DayStopReason,
    DEFAULT_RULEBOOK,
    DifferenceReason,
    type DifferenceReasonDetail,
    differenceReasonHeadline,
    differenceReasonText,
    DpNotValidatedCause,
    LiveTriggerScope,
    personalPayoutOverrideWarningText,
    RetainedCushionBasis,
    RuleSource,
    SizingAssumption,
    SizingConstraint,
    StartBasis,
} from '~/lib/prop-calculator/advisor';

import { ENGINE_TEXT } from '../../../../stubs/engineText';

const SIZING_CONSTRAINT_TEXT =
    englishMessages.propEngine.advisor.sizing.constraint;

const DAY_STOP_REASON_TEXT =
    englishMessages.propEngine.advisor.sizing.dayStopReason;

const SIZING_ASSUMPTION_TEXT =
    englishMessages.propEngine.advisor.assumption.sizing;

function digitsOf(text: string): string {
    return (text.match(/\d/g) ?? []).join('');
}

describe('differenceReasonHeadline (F-124, PD-32)', () => {
    it('names the documented rule when the rulebook matches every default', () => {
        expect(differenceReasonHeadline(ENGINE_TEXT, DEFAULT_RULEBOOK)).toBe(
            'Your rule',
        );
    });

    it('names the custom rule via documentedRuleLabel(rulebookDeviation(...))', () => {
        const custom = {
            ...DEFAULT_RULEBOOK,
            funded: { ...DEFAULT_RULEBOOK.funded, riskCents: 30_000 },
        };
        expect(differenceReasonHeadline(ENGINE_TEXT, custom)).toBe(
            `Your own rule (differs in ${ENGINE_TEXT.t(`advisor.rulebook.ruleSource.${RuleSource.HardRule5}`)})`,
        );
    });
});

describe('differenceReasonText (F-124, PD-32 sentinel test)', () => {
    it('builds text only from the typed fields: the sentinel numbers appear and no others', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            gap: dollars(1234.56),
            kind: DifferenceReason.WithinNoise,
            threshold: dollars(7.25),
        });
        expect(digitsOf(text)).toBe('123456725');
    });

    it('says a suspended account is not sized, with no number in the text (PT-19i, F-118)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            kind: DifferenceReason.Suspended,
        });
        expect(text).toContain('suspended');
        expect(digitsOf(text)).toBe('');
    });

    it('builds the DocumentedLadderNeverFunded text only from the typed simulation count (PT-19i, F-119)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            kind: DifferenceReason.DocumentedLadderNeverFunded,
            sims: 4321,
        });
        expect(digitsOf(text)).toBe('4321');
        expect(text).toContain(
            'Your ladder never passed in 4,321 simulations.',
        );
        expect(text).toContain('never');
    });

    it('builds the EngineLadderNeverFunded text only from the typed simulation count and names the engine ladder, not the documented one (PT-36h)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            kind: DifferenceReason.EngineLadderNeverFunded,
            sims: 654,
        });
        expect(digitsOf(text)).toBe('654');
        expect(text).toContain(
            'Even the best ladder never passed in 654 simulations.',
        );
        expect(text).toContain('never');
        expect(text).not.toContain('documented');
    });

    it('builds the DocumentedLadderNotScored text only from the typed simulation count (PT-19i, F-119)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            kind: DifferenceReason.DocumentedLadderNotScored,
            sims: 987,
        });
        expect(digitsOf(text)).toBe('987');
        expect(text).toContain(
            'Your ladder was not compared (987 simulations).',
        );
        expect(text).toContain(
            'Your ladder was not compared (987 simulations).',
        );
    });

    it('builds the CeilingCap text only from the typed ceiling field (PT-36b F-154)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            ceiling: dollars(9950.5),
            kind: DifferenceReason.CeilingCap,
        });
        expect(digitsOf(text)).toBe('995050');
    });

    it('builds the WouldTriggerLive text only from the typed count, limit and scope fields (PT-36d)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            kind: DifferenceReason.WouldTriggerLive,
            trigger: {
                payoutsTaken: 2,
                scope: LiveTriggerScope.Account,
                triggerAtPayoutCount: 3,
            },
        });
        expect(text).toBe(
            'This would move the account to live: 2 of 3 payouts on this account.',
        );
        expect(digitsOf(text)).toBe('23');
    });

    it('names the firm scope in the WouldTriggerLive text (PT-36d)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            kind: DifferenceReason.WouldTriggerLive,
            trigger: {
                payoutsTaken: 9,
                scope: LiveTriggerScope.Firm,
                triggerAtPayoutCount: 10,
            },
        });
        expect(text).toContain('payouts at this firm since you last went live');
        expect(digitsOf(text)).toBe('910');
    });

    it('says a live account on its still-alive floor is offered one contract at the entered stop, and that any loss breaches the floor, from its typed fields only (PT-73h)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            affordableRisk: dollars(450),
            isPlacedAtEnteredStop: true,
            kind: DifferenceReason.LiveFloorMinimumTrade,
            minimumTradeRisk: dollars(450),
        });
        expect(text).toContain('one contract at your');
        expect(text).toContain('$450');
        expect(text).toContain(
            'of risk, and any loss costs you the account. You can also stop trading.',
        );
        expect(digitsOf(text)).toBe('450');
    });

    it('names the minimum-trade convention and that a live account cannot be repurchased (PT-73h)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            affordableRisk: dollars(450),
            isPlacedAtEnteredStop: true,
            kind: DifferenceReason.LiveFloorMinimumTrade,
            minimumTradeRisk: dollars(450),
        });
        expect(text).toContain(
            'of risk, and any loss costs you the account. You can also stop trading.',
        );
        expect(text).toContain(
            'of risk, and any loss costs you the account. You can also stop trading.',
        );
        expect(text).toContain(
            'of risk, and any loss costs you the account. You can also stop trading.',
        );
        expect(text).not.toContain('caps beside it');
    });

    it('says the caps leave less than the minimum trade, with the bounded risk from its typed field (PT-73h)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            affordableRisk: dollars(200),
            isPlacedAtEnteredStop: true,
            kind: DifferenceReason.LiveFloorMinimumTrade,
            minimumTradeRisk: dollars(450),
        });
        expect(text).toContain('leave only $200 of risk');
        expect(digitsOf(text)).toBe('450200');
    });

    it('says no trade is offered when the caps leave no room (PT-73h)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            affordableRisk: dollars(0),
            isPlacedAtEnteredStop: true,
            kind: DifferenceReason.LiveFloorMinimumTrade,
            minimumTradeRisk: dollars(450),
        });
        expect(text).toContain('Your limits leave no room for it.');
        expect(digitsOf(text)).toBe('450');
    });

    it('says the floor trade is one cent when no instrument and stop are entered (PT-73h)', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            affordableRisk: dollars(0.01),
            isPlacedAtEnteredStop: false,
            kind: DifferenceReason.LiveFloorMinimumTrade,
            minimumTradeRisk: dollars(0.01),
        });
        expect(text).toContain('one cent');
        expect(text).toContain(
            'Your live account is at its drawdown limit. The smallest trade is one cent, $0.01 of risk, and any loss costs you the account. You can also stop trading.',
        );
        expect(text).toContain(
            'of risk, and any loss costs you the account. You can also stop trading.',
        );
        expect(digitsOf(text)).toBe('001');
    });

    it('reports the DpNotValidated cause including SolveCapReached', () => {
        const text = differenceReasonText(ENGINE_TEXT, {
            cause: DpNotValidatedCause.SolveCapReached,
            kind: DifferenceReason.DpNotValidated,
        });
        expect(text.length).toBeGreaterThan(0);
    });

    it('gives every DifferenceReason member a non-empty text', () => {
        const bareDetails: Record<string, DifferenceReasonDetail> = {
            AssumedInputs: { kind: DifferenceReason.AssumedInputs },
            ConsistencyNotEvaluated: {
                kind: DifferenceReason.ConsistencyNotEvaluated,
            },
            DpGridSaturation: { kind: DifferenceReason.DpGridSaturation },
            DpObjectiveMismatch: {
                kind: DifferenceReason.DpObjectiveMismatch,
            },
            DpPayoutPolicyMismatch: {
                kind: DifferenceReason.DpPayoutPolicyMismatch,
            },
            FreshStartApproximation: {
                kind: DifferenceReason.FreshStartApproximation,
            },
            LiveModelApproximation: {
                kind: DifferenceReason.LiveModelApproximation,
            },
            LiveNotModeled: { kind: DifferenceReason.LiveNotModeled },
            LiveTriggersNotChecked: {
                kind: DifferenceReason.LiveTriggersNotChecked,
            },
            NoCushion: { kind: DifferenceReason.NoCushion },
            ObjectiveSpeedVsMonthlyNet: {
                kind: DifferenceReason.ObjectiveSpeedVsMonthlyNet,
            },
            PlanRulesChanged: { kind: DifferenceReason.PlanRulesChanged },
        };
        for (const detail of Object.values(bareDetails)) {
            expect(
                differenceReasonText(ENGINE_TEXT, detail).length,
            ).toBeGreaterThan(0);
        }
    });
});

function alphabetically(a: string, b: string): number {
    return a.localeCompare(b);
}

describe('exhaustive text maps (PT-19 step 8)', () => {
    it('covers every SizingConstraint member with non-empty text', () => {
        expect(
            Object.keys(SIZING_CONSTRAINT_TEXT).toSorted(alphabetically),
        ).toEqual(Object.values(SizingConstraint).toSorted(alphabetically));
        for (const text of Object.values(SIZING_CONSTRAINT_TEXT)) {
            expect(text.length).toBeGreaterThan(0);
        }
    });

    it('covers every DayStopReason member with non-empty text', () => {
        expect(
            Object.keys(DAY_STOP_REASON_TEXT).toSorted(alphabetically),
        ).toEqual(Object.values(DayStopReason).toSorted(alphabetically));
        for (const text of Object.values(DAY_STOP_REASON_TEXT)) {
            expect(text.length).toBeGreaterThan(0);
        }
    });

    it('covers every SizingAssumption member with non-empty text', () => {
        expect(
            Object.keys(SIZING_ASSUMPTION_TEXT).toSorted(alphabetically),
        ).toEqual(Object.values(SizingAssumption).toSorted(alphabetically));
        for (const text of Object.values(SIZING_ASSUMPTION_TEXT)) {
            expect(text.length).toBeGreaterThan(0);
        }
    });
});

describe('differenceReasonText: FlatRiskIgnoresState (PT-67b step 4)', () => {
    const text = differenceReasonText(ENGINE_TEXT, {
        documentedFlatRisk: dollars(250),
        fromStateOptimum: dollars(913.5),
        gapInCombinedSEs: 4.2,
        kind: DifferenceReason.FlatRiskIgnoresState,
    });

    it('never calls a one-step grid point an optimum, funded or eval', () => {
        expect(text.toLowerCase()).not.toContain('optimum');
    });

    it('names the one-step comparison and says the documented sizing follows it', () => {
        expect(text).toContain(
            'Your rule always risks $250. For one trade $913.50 would be better now (4.2 times the margin).',
        );
        expect(text).toContain('For one trade');
    });

    it('keeps the measured gap, or states an exact difference when there is no uncertainty', () => {
        expect(text).toContain('4.2 times the margin');
        expect(
            differenceReasonText(ENGINE_TEXT, {
                documentedFlatRisk: dollars(250),
                fromStateOptimum: dollars(913.5),
                gapInCombinedSEs: null,
                kind: DifferenceReason.FlatRiskIgnoresState,
            }),
        ).toContain('an exact difference');
    });

    it('builds the text only from its typed fields: the sentinel numbers appear and no others', () => {
        expect(digitsOf(text)).toBe('2509135042');
    });
});

describe('personalPayoutOverrideWarningText (PT-19i review, one text for every surface)', () => {
    const warning = {
        horizonDays: 252,
        optimumBustProbability: 0.12,
        optimumMonthlyNet: 4321,
        optimumRequestSize: 2000,
        overrideBustProbability: 0.34,
        overrideMonthlyNet: 1234,
        overrideRequestSize: 750,
        retainedCushion: 2750,
        retainedCushionBasis: RetainedCushionBasis.RulebookSize,
        startBasis: StartBasis.Fresh,
        trials: 2000,
    };

    it('names both request sizes, the funded horizon, both figures and the retained cushion with its basis', () => {
        const text = personalPayoutOverrideWarningText(ENGINE_TEXT, warning);
        expect(text).toContain(
            'Over 252 funded days your payout amount earns less than the best one. Net per month: $1,234',
        );
        expect(text).toContain(
            '$1,234 with payouts of $750, $4,321 with $2,000; chance to lose the account 34% and 12%; $2,750 stays in the account (from your rulebook).',
        );
        expect(text).toContain('$4,321 with $2,000');
        expect(text).toContain(
            '$1,234 with payouts of $750, $4,321 with $2,000; chance to lose the account 34% and 12%; $2,750 stays in the account (from your rulebook).',
        );
    });

    it('names the standard minimum cushion and the personal override as the basis in their own words', () => {
        expect(
            personalPayoutOverrideWarningText(ENGINE_TEXT, {
                ...warning,
                retainedCushionBasis: RetainedCushionBasis.HardRule2Default,
            }),
        ).toContain('(the standard cushion)');
        expect(
            personalPayoutOverrideWarningText(ENGINE_TEXT, {
                ...warning,
                retainedCushionBasis: RetainedCushionBasis.PersonalOverride,
            }),
        ).toContain('(your own choice)');
    });

    it('builds the text only from its typed fields: the sentinel numbers appear and no others', () => {
        expect(
            digitsOf(personalPayoutOverrideWarningText(ENGINE_TEXT, warning)),
        ).toBe('25212347504321200034122750');
    });
});

describe('personalPayoutOverrideWarningText names the basis of its figures (PT-109b step 3, F-146)', () => {
    const warning = {
        horizonDays: 252,
        optimumBustProbability: 0.12,
        optimumMonthlyNet: 4321,
        optimumRequestSize: 2000,
        overrideBustProbability: 0.34,
        overrideMonthlyNet: 1234,
        overrideRequestSize: 750,
        retainedCushion: 2750,
        retainedCushionBasis: RetainedCushionBasis.RulebookSize,
        startBasis: StartBasis.Fresh,
        trials: 2000,
    };

    it('says credit-inclusive monthly net for a fresh-start sweep row', () => {
        const text = personalPayoutOverrideWarningText(ENGINE_TEXT, {
            ...warning,
            startBasis: StartBasis.Fresh,
        });

        expect(text).toContain(
            'Over 252 funded days your payout amount earns less than the best one. Net per month: $1,234',
        );
    });

    it('says expected cash over the funded window for a from-state sweep row, never a monthly figure', () => {
        const text = personalPayoutOverrideWarningText(ENGINE_TEXT, {
            ...warning,
            startBasis: StartBasis.FromState,
        });

        expect(text).toContain(
            'Expected in total: $1,234 with payouts of $750, $4,321 with $2,000',
        );
        expect(text).not.toContain('monthly');
    });

    it('keeps the sentinel digits the same for both bases', () => {
        const fresh = personalPayoutOverrideWarningText(ENGINE_TEXT, {
            ...warning,
            startBasis: StartBasis.Fresh,
        });
        const fromState = personalPayoutOverrideWarningText(ENGINE_TEXT, {
            ...warning,
            startBasis: StartBasis.FromState,
        });

        expect(digitsOf(fromState)).toBe(digitsOf(fresh));
    });
});
