'use client';

import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';
import { cn } from '~/lib/utilities';

import { readyValue } from './bankroll/bankrollStatItems';
import { OUTDATED_CLASS } from './invalidInputs';

export function ResultsBar({
    hasEval,
    isOutdated,
    result,
}: {
    readonly hasEval: boolean;
    readonly isOutdated: boolean;
    readonly result: null | SimOutputs;
}) {
    const { format, t } = useText('propTools');
    return (
        <div className="app-prop-calculator__results-bar sticky bottom-0 z-10 -mx-4 bg-ground pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
            {isOutdated && (
                <p className="m-0 border-t border-line px-4 py-2 text-xs text-ink-muted">
                    {t('results.outdatedShort')}
                </p>
            )}
            <StatStrip
                className={cn(
                    'rounded-none border-x-0 border-b-0',
                    isOutdated && OUTDATED_CLASS,
                )}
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
                        id: hasEval ? 'eval-pass' : 'funded-survive',
                        label: t(
                            hasEval
                                ? 'column.evalPass'
                                : 'column.fundedSurvive',
                        ),
                        value: readyValue(result, (ready) =>
                            shareOfTrialsText(
                                format,
                                ready,
                                hasEval
                                    ? ready.evalPassProbability
                                    : ready.fundedSurvivalProbability,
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
        </div>
    );
}
