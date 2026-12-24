import { type DayStopRule, DayStopRuleKind } from '~/lib/prop-calculator';

import { type ToolsText } from './ToolsText';

export enum DayStopRuleStyle {
    Compact = 'compact',
    Prose = 'prose',
}

export function describeDayStopRule(
    toolsText: ToolsText,
    rule: DayStopRule,
    style: DayStopRuleStyle,
): string {
    switch (style) {
        case DayStopRuleStyle.Compact: {
            return compactDayStopRule(toolsText, rule);
        }
        case DayStopRuleStyle.Prose: {
            return proseDayStopRule(toolsText, rule);
        }
    }
}

function compactDayStopRule(
    { format, t }: ToolsText,
    rule: DayStopRule,
): string {
    switch (rule.kind) {
        case DayStopRuleKind.AfterKLosses: {
            return t(`dayStop.compact.${rule.kind}`, {
                losses: String(rule.k),
            });
        }
        case DayStopRuleKind.AfterTarget: {
            return t(`dayStop.compact.${rule.kind}`, {
                dollars: format.exact(rule.dollars),
            });
        }
        case DayStopRuleKind.DayGreen:
        case DayStopRuleKind.FirstWin:
        case DayStopRuleKind.None: {
            return t(`dayStop.compact.${rule.kind}`);
        }
    }
}

function proseDayStopRule({ format, t }: ToolsText, rule: DayStopRule): string {
    switch (rule.kind) {
        case DayStopRuleKind.AfterKLosses: {
            return t(`dayStop.prose.${rule.kind}`, { losses: rule.k });
        }
        case DayStopRuleKind.AfterTarget: {
            return t(`dayStop.prose.${rule.kind}`, {
                amount: format.currency(rule.dollars),
            });
        }
        case DayStopRuleKind.DayGreen:
        case DayStopRuleKind.FirstWin:
        case DayStopRuleKind.None: {
            return t(`dayStop.prose.${rule.kind}`);
        }
    }
}
