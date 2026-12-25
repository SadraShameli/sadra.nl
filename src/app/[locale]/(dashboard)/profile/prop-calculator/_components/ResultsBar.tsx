'use client';

import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';

import { readyValue } from './bankroll/bankrollStatItems';

export function ResultsBar({ result }: { readonly result: null | SimOutputs }) {
    const { format, t } = useText('propTools');
    return (
        <StatStrip
            className="app-prop-calculator__results-bar sticky bottom-0 z-10 -mx-4 rounded-none border-x-0 border-b-0 bg-ground pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden"
            isLoading={result === null}
            items={[
                {
                    id: 'monthly-net',
                    label: t('column.monthlyNet'),
                    value: readyValue(result, (ready) =>
                        format.currency(ready.expectedMonthlyNet),
                    ),
                },
                {
                    id: 'eval-pass',
                    label: t('column.evalPass'),
                    value: readyValue(result, (ready) =>
                        shareOfTrialsText(
                            format,
                            ready,
                            ready.evalPassProbability,
                        ),
                    ),
                },
                {
                    id: 'cost',
                    label: t('column.cost'),
                    value: readyValue(result, (ready) =>
                        format.currency(ready.expectedTotalCost),
                    ),
                },
            ]}
            label={t('results.title')}
            size={StatStripSize.Compact}
        />
    );
}
