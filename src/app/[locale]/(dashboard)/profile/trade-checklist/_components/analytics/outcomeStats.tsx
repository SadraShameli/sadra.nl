import type { StatStripItem } from '~/components/StatStrip';
import type { OutcomeTally } from '~/lib/trading/analytics';

import { MissingValue } from '~/components/MissingValue';
import { type TextContext, type Translator } from '~/lib/i18n/Translator';

export function expectancyStat(
    { format, t }: TextContext<'tradeChecklist'>,
    tally: OutcomeTally,
): StatStripItem {
    return {
        caption: t('analytics.averageOverR', {
            outcomes: outcomeCount(t, tally.withR),
        }),
        id: 'expectancy',
        label: t('analytics.expectancy'),
        value:
            tally.withR > 0 ? (
                format.r(tally.avgR)
            ) : (
                <MissingValue reason={t('analytics.noRReason')} />
            ),
    };
}

export function outcomeCount(
    t: Translator<'tradeChecklist'>,
    count: number,
): string {
    return t('analytics.outcomeCount', { count });
}
