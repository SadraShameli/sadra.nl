import {
    type ConductPattern,
    PolicyVerification,
} from '~/lib/prop-calculator/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import {
    DifferenceReason,
    type DifferenceReasonDetail,
} from './DifferenceReason';
import { dpIneligibilityText, fundedDpModelGapClause } from './DpAdviceText';
import { liveTriggerCountText } from './PayoutBlockReason';
import { type PersonalPayoutOverrideWarning } from './PayoutSizeSweep';
import { type RulebookParameters } from './Rulebook';
import { documentedRuleLabel, rulebookDeviation } from './RulebookDeviation';
import { StartBasis } from './StartBasis';

type FlatRiskIgnoresStateDetail = Extract<
    DifferenceReasonDetail,
    { readonly kind: DifferenceReason.FlatRiskIgnoresState }
>;

type LiveFloorMinimumTradeDetail = Extract<
    DifferenceReasonDetail,
    { readonly kind: DifferenceReason.LiveFloorMinimumTrade }
>;

export function differenceReasonHeadline(
    text: EngineText,
    rulebook: RulebookParameters,
): string {
    return documentedRuleLabel(text, rulebookDeviation(rulebook));
}

export function differenceReasonText(
    text: EngineText,
    detail: DifferenceReasonDetail,
): string {
    const { format, t } = text;
    const money = (amount: number): string => format.currency(amount, 2);
    switch (detail.kind) {
        case DifferenceReason.AggressiveOptimumChurn: {
            return t('advisor.differenceReason.text.aggressiveOptimumChurn', {
                quote: conductPatternQuote(detail.pattern),
            });
        }
        case DifferenceReason.AssumedInputs: {
            return t('advisor.differenceReason.text.assumedInputs');
        }
        case DifferenceReason.CandidatesLeftOut: {
            return t('advisor.differenceReason.text.candidatesLeftOut', {
                count: detail.leftOutCount,
            });
        }
        case DifferenceReason.CeilingCap: {
            return t('advisor.differenceReason.text.ceilingCap', {
                ceiling: money(detail.ceiling),
            });
        }
        case DifferenceReason.ConsistencyCap: {
            return t('advisor.differenceReason.text.consistencyCap', {
                maximum: money(detail.maxDayProfit),
            });
        }
        case DifferenceReason.ConsistencyNotEvaluated: {
            return t('advisor.differenceReason.text.consistencyNotEvaluated');
        }
        case DifferenceReason.CushionCap: {
            return t('advisor.differenceReason.text.cushionCap', {
                cushion: money(detail.cushion),
            });
        }
        case DifferenceReason.DailyLossCap: {
            return t('advisor.differenceReason.text.dailyLossCap', {
                limit: money(detail.dailyLossLimit),
            });
        }
        case DifferenceReason.DocumentedLadderNeverFunded: {
            return t(
                'advisor.differenceReason.text.documentedLadderNeverFunded',
                { sims: format.exact(detail.sims) },
            );
        }
        case DifferenceReason.DocumentedLadderNotScored: {
            return t(
                'advisor.differenceReason.text.documentedLadderNotScored',
                {
                    sims: format.exact(detail.sims),
                },
            );
        }
        case DifferenceReason.DpGridMisaligned: {
            return t('advisor.differenceReason.text.dpGridMisaligned', {
                drawdown: money(detail.drawdown),
                step: money(detail.step),
            });
        }
        case DifferenceReason.DpGridSaturation: {
            return t('advisor.differenceReason.text.dpGridSaturation');
        }
        case DifferenceReason.DpIneligible: {
            return t('advisor.differenceReason.text.dpIneligible', {
                reason: dpIneligibilityText(text, detail.reason),
            });
        }
        case DifferenceReason.DpModelGap: {
            return t('advisor.differenceReason.text.dpModelGap', {
                gap: fundedDpModelGapClause(text, detail.gap),
            });
        }
        case DifferenceReason.DpNotValidated: {
            return t('advisor.differenceReason.text.dpNotValidated', {
                cause: t(`advisor.differenceReason.cause.${detail.cause}`),
            });
        }
        case DifferenceReason.DpObjectiveMismatch: {
            return t('advisor.differenceReason.text.dpObjectiveMismatch');
        }
        case DifferenceReason.DpPayoutPolicyMismatch: {
            return t('advisor.differenceReason.text.dpPayoutPolicyMismatch');
        }
        case DifferenceReason.DpStateUnreached: {
            return t('advisor.differenceReason.text.dpStateUnreached', {
                day: format.exact(detail.day),
            });
        }
        case DifferenceReason.EngineInputsRefused: {
            return t('advisor.differenceReason.text.engineInputsRefused', {
                refusal: t(
                    `advisor.differenceReason.refusal.${detail.refusal}`,
                ),
            });
        }
        case DifferenceReason.EngineLadderNeverFunded: {
            return t('advisor.differenceReason.text.engineLadderNeverFunded', {
                sims: format.exact(detail.sims),
            });
        }
        case DifferenceReason.FirmMinimumAboveRequest: {
            return t('advisor.differenceReason.text.firmMinimumAboveRequest', {
                minimum: money(detail.minimum),
                requested: money(detail.requested),
            });
        }
        case DifferenceReason.FlatRiskIgnoresState: {
            return t('advisor.differenceReason.text.flatRiskIgnoresState', {
                documented: money(detail.documentedFlatRisk),
                gap: flatRiskGapText(text, detail),
                optimum: money(detail.fromStateOptimum),
            });
        }
        case DifferenceReason.FreshStartApproximation: {
            return t('advisor.differenceReason.text.freshStartApproximation');
        }
        case DifferenceReason.HorizonCreditOneRequest: {
            return t('advisor.differenceReason.text.horizonCreditOneRequest', {
                days: format.exact(detail.horizonDays),
            });
        }
        case DifferenceReason.LiveFloorMinimumTrade: {
            return liveFloorMinimumTradeText(text, detail);
        }
        case DifferenceReason.LiveModelApproximation: {
            return t('advisor.differenceReason.text.liveModelApproximation');
        }
        case DifferenceReason.LiveNotModeled: {
            return t('advisor.differenceReason.text.liveNotModeled');
        }
        case DifferenceReason.LiveTriggersNotChecked: {
            return t('advisor.differenceReason.text.liveTriggersNotChecked');
        }
        case DifferenceReason.NoCushion: {
            return t('advisor.differenceReason.text.noCushion');
        }
        case DifferenceReason.ObjectiveSpeedVsMonthlyNet: {
            return t(
                'advisor.differenceReason.text.objectiveSpeedVsMonthlyNet',
            );
        }
        case DifferenceReason.PayoutPolicyDiffers: {
            return t('advisor.differenceReason.text.payoutPolicyDiffers', {
                engine: money(detail.engineRequest),
                headline: money(detail.headlineRequest),
            });
        }
        case DifferenceReason.PersonalCap: {
            return t('advisor.differenceReason.text.personalCap', {
                cap: money(detail.cap),
            });
        }
        case DifferenceReason.PlanRulesChanged: {
            return t('advisor.differenceReason.text.planRulesChanged');
        }
        case DifferenceReason.RemainingTargetCap: {
            return t('advisor.differenceReason.text.remainingTargetCap', {
                remaining: money(detail.remaining),
            });
        }
        case DifferenceReason.RetainedCushionBasis: {
            return t('advisor.differenceReason.text.retainedCushionBasis', {
                d4: money(detail.d4Cushion),
                rulebook: money(detail.rulebookCushion),
            });
        }
        case DifferenceReason.StaleAdvice: {
            return t('advisor.differenceReason.text.staleAdvice', {
                date: format.date(detail.snapshotDate),
            });
        }
        case DifferenceReason.Suspended: {
            return t('advisor.differenceReason.text.suspended');
        }
        case DifferenceReason.WholeContractPlacement: {
            return t('advisor.differenceReason.text.wholeContractPlacement', {
                contracts: detail.contracts,
            });
        }
        case DifferenceReason.WithinNoise: {
            return t('advisor.differenceReason.text.withinNoise', {
                gap: money(detail.gap),
                threshold: money(detail.threshold),
            });
        }
        case DifferenceReason.WouldTriggerLive: {
            return t('advisor.differenceReason.text.wouldTriggerLive', {
                trigger: liveTriggerCountText(text, detail.trigger),
            });
        }
    }
}

export function personalPayoutOverrideWarningText(
    text: EngineText,
    warning: PersonalPayoutOverrideWarning,
): string {
    const { format, t } = text;
    const values = {
        comparison: overrideComparisonClause(text, warning),
        days: format.exact(warning.horizonDays),
        figures: t('advisor.differenceReason.override.figures', {
            basis: t(
                `advisor.sizing.retainedCushionBasis.${warning.retainedCushionBasis}`,
            ),
            cushion: format.currency(warning.retainedCushion),
            optimumBust: format.simulatedShare(
                warning.optimumBustProbability,
                warning.trials,
            ),
            optimumNet: format.currency(warning.optimumMonthlyNet),
            optimumRequest: format.currency(warning.optimumRequestSize),
            overrideBust: format.simulatedShare(
                warning.overrideBustProbability,
                warning.trials,
            ),
            overrideNet: format.currency(warning.overrideMonthlyNet),
            overrideRequest: format.currency(warning.overrideRequestSize),
        }),
    };
    return t(
        warning.startBasis === StartBasis.FromState
            ? 'advisor.differenceReason.override.fromState'
            : 'advisor.differenceReason.override.fromStart',
        values,
    );
}

function conductPatternQuote(pattern: ConductPattern): string {
    const { source } = pattern;
    switch (source.verification) {
        case PolicyVerification.Confirmed:
        case PolicyVerification.Conflict: {
            return source.quote;
        }
        case PolicyVerification.NeedsPaste:
        case PolicyVerification.NotFound: {
            return pattern.consequence;
        }
    }
}

function flatRiskGapText(
    { format, t }: EngineText,
    { gapInCombinedSEs }: FlatRiskIgnoresStateDetail,
): string {
    return gapInCombinedSEs === null
        ? t('advisor.differenceReason.text.gapExact')
        : t('advisor.differenceReason.text.gapInStandardErrors', {
              count: format.number(gapInCombinedSEs, 1),
          });
}

function liveFloorMinimumTradeText(
    { format, t }: EngineText,
    detail: LiveFloorMinimumTradeDetail,
): string {
    const trade = t('advisor.differenceReason.text.liveFloorMinimumTrade', {
        isPlaced: detail.isPlacedAtEnteredStop ? 'yes' : 'no',
        risk: format.currency(detail.minimumTradeRisk, 2),
    });
    if (detail.affordableRisk >= detail.minimumTradeRisk) return trade;
    return detail.affordableRisk > 0
        ? t('advisor.differenceReason.text.liveFloorMinimumTradeLimited', {
              affordable: format.currency(detail.affordableRisk, 2),
              trade,
          })
        : t('advisor.differenceReason.text.liveFloorMinimumTradeRefused', {
              trade,
          });
}

function overrideComparisonClause(
    { t }: EngineText,
    warning: PersonalPayoutOverrideWarning,
): string {
    if (warning.overrideMonthlyNet < warning.optimumMonthlyNet) {
        return t('advisor.differenceReason.override.underperforms');
    }
    const isMoreLikelyToBust =
        warning.overrideBustProbability > warning.optimumBustProbability;
    return t(
        `advisor.differenceReason.override.${isMoreLikelyToBust ? 'moreBust' : 'beyondNoise'}`,
    );
}
