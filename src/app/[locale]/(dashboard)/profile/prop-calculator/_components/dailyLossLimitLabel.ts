import {
    type DailyLossLimitConfig,
    DailyLossLimitShape,
    describeDailyLossLimit,
} from '~/lib/prop-calculator';
import { dailyLossLimitText } from '~/lib/prop-calculator/describe';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export function dailyLossLimitLabel(
    engineText: EngineText,
    config: DailyLossLimitConfig,
): null | string {
    return describeDailyLossLimit(config).kind === DailyLossLimitShape.None
        ? null
        : dailyLossLimitText(engineText, config);
}
