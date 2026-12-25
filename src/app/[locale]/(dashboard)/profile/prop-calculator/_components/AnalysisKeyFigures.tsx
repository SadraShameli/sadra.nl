'use client';

import { useMemo } from 'react';

import { knownCaption, StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { useText } from '~/lib/i18n/useText';
import { type SimInputs, type SimOutputs } from '~/lib/prop-calculator';

import { readyValue } from './bankroll/bankrollStatItems';
import { resilienceFigures } from './resilienceModel';
import { breakEvenWinRate, edgeFigures, zLevel } from './StrategyAnalysis';
import { tailRiskFigures } from './TailRiskPanel';
import { type ToolsText } from './ToolsText';
import { ValueOrMissing } from './ValueOrMissing';

export function AnalysisKeyFigures({
    baseInputs,
    isComputing,
    result,
}: {
    readonly baseInputs: SimInputs;
    readonly isComputing: boolean;
    readonly result: null | SimOutputs;
}) {
    const { format, t } = useText('propTools');
    const figures = useMemo(
        () =>
            result === null
                ? null
                : {
                      edge: edgeFigures(baseInputs, result),
                      resilience: resilienceFigures(baseInputs, result),
                      result,
                      tail: tailRiskFigures(result),
                  },
        [baseInputs, result],
    );
    const breakEven = format.percent(breakEvenWinRate(baseInputs.rrRatio));
    return (
        <ToolPanel
            description={t('keyFigures.lead')}
            isComputing={isComputing}
            title={t('keyFigures.title')}
        >
            <StatStrip
                isLoading={figures === null}
                items={[
                    {
                        ...knownCaption(t('keyFigures.perTradeCaption')),
                        id: 'per-trade',
                        label: t('strategyAnalysis.perTradeDollars'),
                        value: readyValue(figures, (ready) =>
                            format.signedCurrency(
                                ready.result.expectancyDollars,
                            ),
                        ),
                    },
                    {
                        ...knownCaption(
                            t('keyFigures.breakEven', { percent: breakEven }),
                        ),
                        id: 'edge-margin',
                        label: t('strategyAnalysis.edgeMargin'),
                        value: readyValue(figures, (ready) =>
                            format.percentPoints(ready.edge.edgeMargin),
                        ),
                    },
                    {
                        ...knownCaption(
                            t(
                                baseInputs.plan.isInstantFunded
                                    ? 'keyFigures.certaintyCaptionNoEval'
                                    : 'keyFigures.certaintyCaption',
                            ),
                        ),
                        id: 'certainty',
                        label: t('strategyAnalysis.edgeConfidence'),
                        value: readyValue(figures, ({ edge }) => (
                            <ValueOrMissing
                                reason={t('missingReason.noPass')}
                                value={certaintyText(t, edge)}
                            />
                        )),
                    },
                    {
                        ...knownCaption(t('results.monthlyNetCaption')),
                        id: 'monthly-net',
                        label: t('column.monthlyNet'),
                        value: readyValue(figures, (ready) =>
                            format.currency(ready.result.expectedMonthlyNet),
                        ),
                    },
                    {
                        ...knownCaption(t('tailRisk.var95Caption')),
                        id: 'bad-case',
                        label: t('tailRisk.var95'),
                        value: readyValue(figures, ({ tail }) => (
                            <ValueOrMissing
                                reason={t('missingReason.simulatedFinite')}
                                value={
                                    tail === null
                                        ? null
                                        : format.currency(tail.var95)
                                }
                            />
                        )),
                    },
                    {
                        ...knownCaption(t('keyFigures.streakCaption')),
                        id: 'loss-streak',
                        label: t('keyFigures.streak'),
                        value: readyValue(figures, ({ resilience }) =>
                            t('keyFigures.streakValue', {
                                survived: String(resilience.lossToler),
                                worst: String(resilience.p95),
                            }),
                        ),
                    },
                ]}
            />
        </ToolPanel>
    );
}

function certaintyText(
    t: ToolsText['t'],
    { edgeMargin, zScore }: ReturnType<typeof edgeFigures>,
): null | string {
    if (edgeMargin <= 0) return t('strategyAnalysis.noEdge');
    return zScore === null
        ? null
        : t(`strategyAnalysis.zLevel.${zLevel(zScore)}`);
}
