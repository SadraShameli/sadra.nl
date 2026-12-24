import {
    type DailyLossLimitConfig,
    type DailyLossLimitDescriptor,
    DailyLossLimitShape,
    describeDailyLossLimit,
} from '~/lib/prop-calculator/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export function dailyLossLimitText(
    text: EngineText,
    config: DailyLossLimitConfig,
): string {
    return descriptorText(text, describeDailyLossLimit(config));
}

function currencyRangeText(
    { format, t }: EngineText,
    min: number,
    max: number,
): string {
    return t('describe.dailyLossLimit.range', {
        max: format.wholeOrCentsCurrency(max),
        min: format.wholeOrCentsCurrency(min),
    });
}

function descriptorText(
    text: EngineText,
    descriptor: DailyLossLimitDescriptor,
): string {
    const { format, t } = text;
    switch (descriptor.kind) {
        case DailyLossLimitShape.Fixed: {
            return format.wholeOrCentsCurrency(descriptor.amount);
        }
        case DailyLossLimitShape.None: {
            return t('describe.dailyLossLimit.none');
        }
        case DailyLossLimitShape.Range: {
            return currencyRangeText(text, descriptor.min, descriptor.max);
        }
        case DailyLossLimitShape.RangeWithUnlimitedTier: {
            return t('describe.dailyLossLimit.rangeWithUnlimitedTier', {
                limited:
                    descriptor.max <= descriptor.min
                        ? format.wholeOrCentsCurrency(descriptor.min)
                        : currencyRangeText(
                              text,
                              descriptor.min,
                              descriptor.max,
                          ),
            });
        }
        case DailyLossLimitShape.ShareOfPeak: {
            return t('describe.dailyLossLimit.shareOfPeak', {
                share: format.exact(descriptor.share * 100),
            });
        }
        case DailyLossLimitShape.Staged: {
            return t('describe.dailyLossLimit.staged', {
                after: descriptorText(text, descriptor.after),
                before: descriptorText(text, descriptor.before),
            });
        }
    }
}
