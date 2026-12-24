import {
    type AccountsText,
    usdCentsFromDollars,
    usdCentsText,
} from '~/lib/prop-accounts/core';
import { ConsistencyRule } from '~/lib/prop-calculator';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export enum ConsistencyFindingKind {
    EvalWarning = 'consistency-eval-warning',
    FundedWarning = 'consistency-funded-warning',
    ViolatedEval = 'consistency-violated-eval',
    ViolatedEvalAboveDoubleBestDay = 'consistency-violated-eval-above-double-best-day',
    ViolatedEvalAtTarget = 'consistency-violated-eval-at-target',
    ViolatedFunded = 'consistency-violated-funded',
}

export type ConsistencyFinding = (
    | {
          readonly bestDay: number;
          readonly kind: ConsistencyFindingKind.EvalWarning;
          readonly profitAtPass: number;
          readonly win: number;
      }
    | {
          readonly bestDay: number;
          readonly kind: ConsistencyFindingKind.ViolatedEvalAboveDoubleBestDay;
          readonly more: number;
          readonly required: number;
      }
    | {
          readonly kind: ConsistencyFindingKind.FundedWarning;
          readonly room: number;
          readonly win: number;
      }
    | {
          readonly kind: ConsistencyFindingKind.ViolatedEvalAtTarget;
          readonly more: number;
          readonly required: number;
      }
    | {
          readonly kind:
              | ConsistencyFindingKind.ViolatedEval
              | ConsistencyFindingKind.ViolatedFunded;
          readonly needed: number;
      }
) & {
    readonly rule: ConsistencyRuleFields;
};

export type ConsistencyRuleFields = Pick<
    ConsistencyRule,
    | 'basis'
    | 'boundary'
    | 'maxBestDayShare'
    | 'nonPositiveProfit'
    | 'scope'
    | 'violationEffect'
>;

export function consistencyFindingText(
    text: AccountsText,
    engineText: EngineText,
    finding: ConsistencyFinding,
): string {
    const { format, t } = text;
    const money = (amount: number): string =>
        usdCentsText(format, usdCentsFromDollars(amount));
    const share = shareLabelOf(engineText, finding.rule);
    switch (finding.kind) {
        case ConsistencyFindingKind.EvalWarning: {
            return t('alerts.consistency.evalWarning', {
                bestDay: money(finding.bestDay),
                profitAtPass: money(finding.profitAtPass),
                share,
                win: money(finding.win),
            });
        }
        case ConsistencyFindingKind.FundedWarning: {
            return t('alerts.consistency.fundedWarning', {
                room: money(finding.room),
                share,
                win: money(finding.win),
            });
        }
        case ConsistencyFindingKind.ViolatedEval: {
            return t('alerts.consistency.violatedEval', {
                needed: money(finding.needed),
                share,
            });
        }
        case ConsistencyFindingKind.ViolatedEvalAboveDoubleBestDay: {
            return t('alerts.consistency.violatedEvalAboveDoubleBestDay', {
                bestDay: money(finding.bestDay),
                more: money(finding.more),
                required: money(finding.required),
                share,
            });
        }
        case ConsistencyFindingKind.ViolatedEvalAtTarget: {
            return t('alerts.consistency.violatedEvalAtTarget', {
                more: money(finding.more),
                required: money(finding.required),
                share,
            });
        }
        case ConsistencyFindingKind.ViolatedFunded: {
            return t('alerts.consistency.violatedFunded', {
                needed: money(finding.needed),
                share,
            });
        }
    }
}

export function consistencyRuleFields({
    basis,
    boundary,
    maxBestDayShare,
    nonPositiveProfit,
    scope,
    violationEffect,
}: ConsistencyRule): ConsistencyRuleFields {
    return {
        basis,
        boundary,
        maxBestDayShare,
        nonPositiveProfit,
        scope,
        violationEffect,
    };
}

function shareLabelOf(
    engineText: EngineText,
    rule: ConsistencyRuleFields,
): string {
    return new ConsistencyRule(
        rule.scope,
        rule.maxBestDayShare,
        rule.basis,
        rule.violationEffect,
        rule.boundary,
        rule.nonPositiveProfit,
    ).shareLabel(engineText);
}
