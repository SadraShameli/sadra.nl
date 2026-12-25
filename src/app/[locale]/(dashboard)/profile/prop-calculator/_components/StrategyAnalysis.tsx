'use client';

import { type ReactNode, useMemo } from 'react';

import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { SampledSentence } from '~/components/SampledText';
import {
    knownCaption,
    StatStrip,
    type StatStripItem,
} from '~/components/StatStrip';
import { Separator } from '~/components/ui/separator';
import { useText } from '~/lib/i18n/useText';
import {
    dollars,
    resolveCopyAccounts,
    type SimInputs,
    type SimOutputs,
} from '~/lib/prop-calculator';
import {
    EconomicsDisclosure,
    requiredR,
} from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { standardDeviation } from '~/lib/prop-calculator/stats';
import { cn } from '~/lib/utilities';

import { readyValue } from './bankroll/bankrollStatItems';
import { attemptEconomicsCardModel } from './economics/attemptEconomicsModel';
import {
    averageTradeSize,
    type KellyIndex,
    KellyIndexStatus,
    kellySizing,
} from './kellySizing';
import { panelDescription } from './kpiDescriptions';
import { SAMPLE_SHARE } from './pendingSamples';
import { type ToolPagesText } from './ToolPagesText';
import { type ToolsText } from './ToolsText';
import { ValueOrMissing } from './ValueOrMissing';

enum RatioBench {
    Acceptable = 'acceptable',
    Excellent = 'excellent',
    Good = 'good',
    Healthy = 'healthy',
    Losing = 'losing',
    Marginal = 'marginal',
    Poor = 'poor',
    Strong = 'strong',
}

enum UlcerBench {
    HighPain = 'highPain',
    LowPain = 'lowPain',
    Moderate = 'moderate',
}

enum ZLevel {
    Moderate = 'moderate',
    Strong = 'strong',
    Weak = 'weak',
}

type EdgeFigures = ReturnType<typeof edgeFigures>;

interface RatioItemOptions {
    bench: ReactNode;
    id: string;
    label: string;
    value: ReactNode;
}

interface StrategyAnalysisProperties {
    baseInputs: SimInputs;
    result: null | SimOutputs;
}

export function breakEvenWinRate(rrRatio: number): number {
    return 1 / (1 + rrRatio);
}

export function edgeFigures(
    { plan, rrRatio, winrate }: Pick<SimInputs, 'plan' | 'rrRatio' | 'winrate'>,
    result: Pick<SimOutputs, 'tradesPerCycle' | 'tradesPerSuccessfulAttempt'>,
) {
    const breakEvenWR = breakEvenWinRate(rrRatio);
    const edgeMargin = winrate - breakEvenWR;

    const hasEdge = edgeMargin > 0;
    const N = plan.isInstantFunded
        ? result.tradesPerCycle
        : result.tradesPerSuccessfulAttempt;
    const denom = breakEvenWR * (1 - breakEvenWR);
    const zScore =
        hasEdge && N > 0 && denom > 0
            ? edgeMargin / Math.sqrt(denom / N)
            : null;
    const minTrades =
        hasEdge && denom > 0
            ? Math.ceil((1.645 / edgeMargin) ** 2 * denom)
            : null;

    return {
        breakEvenWR,
        edgeMargin,
        measuredTrades: N,
        minTrades,
        zScore,
    };
}

export default function StrategyAnalysis({
    baseInputs,
    result,
}: StrategyAnalysisProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const pagesText = useText('propToolPages');
    const engineText = useText('propEngine');
    const { plan, rrRatio, winrate } = baseInputs;
    const drawdownAmount = plan.drawdown.amount;
    const basisValues = {
        amount: format.currency(drawdownAmount),
        hasEval: plan.isInstantFunded ? 'no' : 'yes',
    };
    const drawdownBasis = t('strategyAnalysis.drawdownBasis', basisValues);
    const averageRiskBasis = t(
        'strategyAnalysis.averageRiskBasis',
        basisValues,
    );
    const kellyFractionText = (fractionOfDrawdown: number) =>
        fractionOfDrawdown > 0
            ? t('strategyAnalysis.kellyFraction', {
                  amount: format.currency(fractionOfDrawdown * drawdownAmount),
                  percent: format.percent(fractionOfDrawdown),
              })
            : t('strategyAnalysis.noEdge');
    const figures = useMemo(
        () =>
            result === null
                ? null
                : strategyFigures(pagesText, engineText, baseInputs, result),
        [baseInputs, engineText, pagesText, result],
    );
    const show = (write: (ready: NonNullable<typeof figures>) => ReactNode) =>
        readyValue(figures, write);
    const hasEdge = winrate > breakEvenWinRate(rrRatio);
    const signedShare = (share: number) =>
        format.signedPercent(share, Math.abs(share) < 0.1 ? 1 : 0);

    return (
        <div className="app-prop-calculator__strategy-analysis flex flex-col gap-6">
            <section className={cn('app-prop-calculator__strategy-returns')}>
                <SectionHeader
                    description={panelDescription(
                        pagesText,
                        'returnsBreakdown',
                    )}
                    title={t('strategyAnalysis.returnsBreakdown')}
                />
                <StatStrip
                    isLoading={figures === null}
                    items={[
                        {
                            caption: show(({ breakdown }) =>
                                t('strategyAnalysis.annualizedRoiCaption', {
                                    month: signedShare(breakdown.monthlyPct),
                                    week: signedShare(breakdown.weeklyPct),
                                }),
                            ),
                            id: 'annualized-roi',
                            label: t('strategyAnalysis.annualizedRoi'),
                            pendingCaption: (
                                <SampledSentence
                                    write={(sampled) =>
                                        t(
                                            'strategyAnalysis.annualizedRoiCaption',
                                            {
                                                month: sampled(
                                                    signedShare(
                                                        SAMPLE_SHARE / 10,
                                                    ),
                                                ),
                                                week: sampled(
                                                    signedShare(
                                                        SAMPLE_SHARE / 10,
                                                    ),
                                                ),
                                            },
                                        )
                                    }
                                />
                            ),
                            value: show(({ breakdown }) =>
                                t('strategyAnalysis.annualizedRoiValue', {
                                    percent: signedShare(breakdown.yearlyPct),
                                }),
                            ),
                        },
                        {
                            ...knownCaption(
                                t('strategyAnalysis.avgTradeSizeCaption', {
                                    ratio: format.number(rrRatio, 2),
                                }),
                            ),
                            id: 'avg-trade-size',
                            label: t('strategyAnalysis.avgTradeSize'),
                            value: show(({ averageTrade }) => (
                                <ValueOrMissing
                                    reason={t('missingReason.noTrade')}
                                    value={
                                        averageTrade === null
                                            ? null
                                            : `${format.signedCurrency(averageTrade.win)} / ${format.signedCurrency(-averageTrade.loss)}`
                                    }
                                />
                            )),
                        },
                        ...(plan.isInstantFunded
                            ? []
                            : [
                                  {
                                      caption: show(({ breakdown }) =>
                                          breakdown.tradesPerPass > 0
                                              ? t(
                                                    'strategyAnalysis.tradesPerPassCaption',
                                                    {
                                                        losses: format.number(
                                                            breakdown.losses,
                                                            1,
                                                        ),
                                                        wins: format.number(
                                                            breakdown.wins,
                                                            1,
                                                        ),
                                                    },
                                                )
                                              : t(
                                                    'strategyAnalysis.noPassingTrials',
                                                ),
                                      ),
                                      id: 'trades-per-pass',
                                      label: t(
                                          'strategyAnalysis.tradesPerPass',
                                      ),
                                      pendingCaption: (
                                          <SampledSentence
                                              write={(sampled) =>
                                                  t(
                                                      'strategyAnalysis.tradesPerPassCaption',
                                                      {
                                                          losses: sampled(
                                                              '10.5',
                                                          ),
                                                          wins: sampled('10.5'),
                                                      },
                                                  )
                                              }
                                          />
                                      ),
                                      value: show(({ breakdown }) => (
                                          <ValueOrMissing
                                              reason={t('missingReason.noPass')}
                                              value={
                                                  breakdown.tradesPerPass > 0
                                                      ? t(
                                                            'strategyAnalysis.tradesPerPassValue',
                                                            {
                                                                count: format.number(
                                                                    breakdown.tradesPerPass,
                                                                    1,
                                                                ),
                                                            },
                                                        )
                                                      : null
                                              }
                                          />
                                      )),
                                  },
                                  {
                                      ...knownCaption(
                                          t('strategyAnalysis.sumRCaption', {
                                              loss: format.number(1, 2),
                                              win: format.number(rrRatio, 2),
                                          }),
                                      ),
                                      id: 'sum-r-per-pass',
                                      label: t('strategyAnalysis.sumR'),
                                      value: show(({ breakdown }) => (
                                          <ValueOrMissing
                                              reason={t('missingReason.noPass')}
                                              value={
                                                  breakdown.tradesPerPass > 0
                                                      ? format.r(
                                                            breakdown.sumR,
                                                            1,
                                                        )
                                                      : null
                                              }
                                          />
                                      )),
                                  },
                              ]),
                        {
                            caption: show(({ result }) =>
                                t('strategyAnalysis.drawdownWorst', {
                                    percent: format.percent(
                                        result.maxDrawdownP95 /
                                            plan.accountSize,
                                    ),
                                }),
                            ),
                            id: 'drawdown-percent',
                            label: t('strategyAnalysis.drawdownPercent'),
                            pendingCaption: (
                                <SampledSentence
                                    write={(sampled) =>
                                        t('strategyAnalysis.drawdownWorst', {
                                            percent: sampled(
                                                format.percent(SAMPLE_SHARE),
                                            ),
                                        })
                                    }
                                />
                            ),
                            value: show(({ result }) =>
                                t('strategyAnalysis.drawdownAvg', {
                                    percent: format.percent(
                                        result.maxDrawdownP50 /
                                            plan.accountSize,
                                    ),
                                }),
                            ),
                        },
                        {
                            caption: show(({ result }) =>
                                t('strategyAnalysis.balanceRangeCaption', {
                                    count: format.count(
                                        result.finalBalances.length,
                                    ),
                                }),
                            ),
                            id: 'balance-range',
                            label: t('strategyAnalysis.balanceRange'),
                            pendingCaption: (
                                <SampledSentence
                                    write={(sampled) =>
                                        t(
                                            'strategyAnalysis.balanceRangeCaption',
                                            {
                                                count: sampled(
                                                    format.count(
                                                        baseInputs.trials,
                                                    ),
                                                ),
                                            },
                                        )
                                    }
                                />
                            ),
                            value: show(({ breakdown }) =>
                                t('strategyAnalysis.balanceRangeValue', {
                                    high: format.currency(breakdown.maxBal),
                                    low: format.currency(breakdown.minBal),
                                }),
                            ),
                        },
                    ]}
                />
            </section>

            <Separator className="bg-border/40" />

            <section
                className={cn('app-prop-calculator__strategy-risk-adjusted')}
            >
                <SectionHeader
                    description={panelDescription(pagesText, 'riskReturn')}
                    title={t('strategyAnalysis.riskAdjusted')}
                />
                <StatStrip
                    isLoading={figures === null}
                    items={[
                        ratioItem({
                            bench: show(({ ratios }) =>
                                t(
                                    `strategyAnalysis.bench.${pfBench(ratios.profitFactor)}`,
                                ),
                            ),
                            id: 'profit-factor',
                            label: t('strategyAnalysis.profitFactor'),
                            value: show(({ ratios }) =>
                                Number.isFinite(ratios.profitFactor)
                                    ? format.number(ratios.profitFactor, 2)
                                    : '∞',
                            ),
                        }),
                        ratioItem({
                            bench: show(({ ratios }) =>
                                t(
                                    `strategyAnalysis.bench.${riskAdjustedRatioBench(ratios.sharpe)}`,
                                ),
                            ),
                            id: 'sharpe',
                            label: t('strategyAnalysis.sharpe'),
                            value: show(({ ratios }) =>
                                format.number(ratios.sharpe, 2),
                            ),
                        }),
                        ratioItem({
                            bench: show(({ ratios }) =>
                                t(
                                    `strategyAnalysis.bench.${riskAdjustedRatioBench(ratios.sortino)}`,
                                ),
                            ),
                            id: 'sortino',
                            label: t('strategyAnalysis.sortino'),
                            value: show(({ ratios }) =>
                                format.number(ratios.sortino, 2),
                            ),
                        }),
                        ratioItem({
                            bench: show(({ ratios }) =>
                                t(
                                    `strategyAnalysis.bench.${calmarBench(ratios.calmar)}`,
                                ),
                            ),
                            id: 'calmar',
                            label: t('strategyAnalysis.calmar'),
                            value: show(({ ratios }) =>
                                format.number(ratios.calmar, 2),
                            ),
                        }),
                        ratioItem({
                            bench: show(({ ratios }) =>
                                t(
                                    ratios.recovery > 1
                                        ? 'strategyAnalysis.bench.netAboveDrawdown'
                                        : 'strategyAnalysis.bench.netBelowDrawdown',
                                ),
                            ),
                            id: 'recovery-factor',
                            label: t('strategyAnalysis.recoveryFactor'),
                            value: show(({ ratios }) =>
                                format.number(ratios.recovery, 2),
                            ),
                        }),
                        ratioItem({
                            bench: show(({ ratios }) =>
                                t(
                                    `strategyAnalysis.bench.${omegaBench(ratios.omega)}`,
                                ),
                            ),
                            id: 'omega',
                            label: t('strategyAnalysis.omega'),
                            value: show(({ ratios }) =>
                                Number.isFinite(ratios.omega)
                                    ? format.number(ratios.omega, 2)
                                    : '∞',
                            ),
                        }),
                        ratioItem({
                            bench: show(({ ratios }) =>
                                t(
                                    `strategyAnalysis.bench.${gainToPainBench(ratios.gainToPain)}`,
                                ),
                            ),
                            id: 'gain-to-pain',
                            label: t('strategyAnalysis.gainToPain'),
                            value: show(({ ratios }) =>
                                Number.isFinite(ratios.gainToPain)
                                    ? format.number(ratios.gainToPain, 2)
                                    : '∞',
                            ),
                        }),
                        ratioItem({
                            bench: show(({ ratios }) =>
                                t(
                                    `strategyAnalysis.bench.${ulcerBench(ratios.ulcerIndex)}`,
                                ),
                            ),
                            id: 'ulcer-index',
                            label: t('strategyAnalysis.ulcer'),
                            value: show(({ ratios }) =>
                                format.number(ratios.ulcerIndex, 1),
                            ),
                        }),
                    ]}
                />
            </section>

            <Separator className="bg-border/40" />

            <section className={cn('app-prop-calculator__strategy-edge')}>
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-3">
                        <PanelSubheading
                            info={panelDescription(pagesText, 'strategyDNA')}
                        >
                            {t('strategyAnalysis.expectancy')}
                        </PanelSubheading>
                        <StatStrip
                            isLoading={figures === null}
                            items={[
                                {
                                    id: 'per-trade-r',
                                    label: t('strategyAnalysis.perTradeR'),
                                    value: show(({ result }) =>
                                        format.r(result.expectancyR),
                                    ),
                                },
                                {
                                    id: 'per-trade-dollars',
                                    label: t(
                                        'strategyAnalysis.perTradeDollars',
                                    ),
                                    value: show(({ result }) =>
                                        format.currency(
                                            result.expectancyDollars,
                                        ),
                                    ),
                                },
                                {
                                    id: 'break-even-wr',
                                    label: t('strategyAnalysis.breakEvenWr'),
                                    value: format.percent(
                                        breakEvenWinRate(rrRatio),
                                    ),
                                },
                                {
                                    id: 'edge-margin',
                                    label: t('strategyAnalysis.edgeMargin'),
                                    value: show(({ edge }) =>
                                        format.percentPoints(edge.edgeMargin),
                                    ),
                                },
                                {
                                    ...knownCaption(
                                        t(
                                            'strategyAnalysis.edgeLeverageCaption',
                                        ),
                                    ),
                                    id: 'edge-leverage',
                                    label: t('strategyAnalysis.edgeLeverage'),
                                    value: show(({ edgeLeverage }) => (
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.pricedAttempt',
                                            )}
                                            value={
                                                edgeLeverage === null
                                                    ? null
                                                    : format.multiple(
                                                          edgeLeverage,
                                                      )
                                            }
                                        />
                                    )),
                                },
                                ...(plan.isInstantFunded
                                    ? []
                                    : [
                                          {
                                              id: 'net-r-to-pass',
                                              label: t(
                                                  'strategyAnalysis.netRToPass',
                                              ),
                                              value: show(({ netRToPass }) => (
                                                  <ValueOrMissing
                                                      reason={t(
                                                          'missingReason.riskPerPass',
                                                      )}
                                                      value={
                                                          netRToPass === null
                                                              ? null
                                                              : format.r(
                                                                    netRToPass,
                                                                    1,
                                                                )
                                                      }
                                                  />
                                              )),
                                          },
                                      ]),
                            ]}
                        />
                    </div>
                    <div className="flex flex-col gap-3">
                        <PanelSubheading>
                            {t('strategyAnalysis.edgeConfidence')}
                        </PanelSubheading>
                        <StatStrip
                            isLoading={figures === null}
                            items={[
                                {
                                    id: 'trades-per-eval',
                                    label: t(
                                        plan.isInstantFunded
                                            ? 'strategyAnalysis.tradesPerAccount'
                                            : 'strategyAnalysis.tradesPerEval',
                                    ),
                                    value: show(({ edge }) => (
                                        <ValueOrMissing
                                            reason={t('missingReason.noPass')}
                                            value={
                                                edge.measuredTrades > 0
                                                    ? format.count(
                                                          edge.measuredTrades,
                                                      )
                                                    : null
                                            }
                                        />
                                    )),
                                },
                                ...zScoreItems(
                                    toolsText,
                                    figures?.edge ?? null,
                                    hasEdge,
                                ),
                            ]}
                        />
                    </div>
                    <div className="flex flex-col gap-3">
                        <PanelSubheading>
                            {t('strategyAnalysis.kelly')}
                        </PanelSubheading>
                        <p className="text-xs text-muted-foreground">
                            {t('strategyAnalysis.kellyNote', {
                                disclosure: engineText.t(
                                    `economics.disclosure.${EconomicsDisclosure.KellyNotPropSizing}`,
                                ),
                            })}
                        </p>
                        <StatStrip
                            isLoading={figures === null}
                            items={[
                                {
                                    ...knownCaption(drawdownBasis),
                                    id: 'full-kelly',
                                    label: t('strategyAnalysis.fullKelly'),
                                    value: show(({ kelly }) =>
                                        kellyFractionText(kelly.fullKelly),
                                    ),
                                },
                                {
                                    ...knownCaption(drawdownBasis),
                                    id: 'half-kelly',
                                    label: t('strategyAnalysis.halfKelly'),
                                    value: show(({ kelly }) =>
                                        kellyFractionText(kelly.halfKelly),
                                    ),
                                },
                                {
                                    ...knownCaption(averageRiskBasis),
                                    id: 'average-risk',
                                    label: t('strategyAnalysis.averageRisk'),
                                    value: show(({ kelly }) => (
                                        <ValueOrMissing
                                            reason={t('missingReason.noTrade')}
                                            value={
                                                kelly.currentRiskFraction ===
                                                null
                                                    ? null
                                                    : format.percent(
                                                          kelly.currentRiskFraction,
                                                      )
                                            }
                                        />
                                    )),
                                },
                                kellyIndexItem(
                                    toolsText,
                                    t('strategyAnalysis.kellyIndexBasis'),
                                    figures?.kelly.kellyIndex ?? null,
                                    hasEdge,
                                ),
                            ]}
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}

export function zLevel(z: number): ZLevel {
    if (z >= 1.645) return ZLevel.Strong;
    return z >= 1.28 ? ZLevel.Moderate : ZLevel.Weak;
}

function breakdownFigures(
    { copyAccounts, plan }: SimInputs,
    result: SimOutputs,
) {
    const accounts = resolveCopyAccounts(copyAccounts);
    const accountSize = plan.accountSize;
    const perAccountMonthlyNet = result.expectedMonthlyNet / accounts;
    const yearlyPct = (perAccountMonthlyNet * 12) / accountSize;
    const monthlyPct = perAccountMonthlyNet / accountSize;
    const weeklyPct = monthlyPct / 4.2;

    const tradesPerPass = result.tradesPerSuccessfulAttempt;
    const wins = result.winsPerSuccessfulAttempt;
    const losses = result.lossesPerSuccessfulAttempt;
    const sumR = result.netRPerSuccessfulAttempt;

    let minBal = Infinity;
    let maxBal = -Infinity;
    for (const b of result.finalBalances) {
        if (b < minBal) minBal = b;
        if (b > maxBal) maxBal = b;
    }
    if (!Number.isFinite(minBal)) minBal = accountSize;
    if (!Number.isFinite(maxBal)) maxBal = accountSize;

    return {
        losses,
        maxBal,
        minBal,
        monthlyPct,
        sumR,
        tradesPerPass,
        weeklyPct,
        wins,
        yearlyPct,
    };
}
function calmarBench(v: number): RatioBench {
    if (v > 3) return RatioBench.Excellent;
    if (v > 2) return RatioBench.Good;
    return v > 1 ? RatioBench.Acceptable : RatioBench.Poor;
}
function edgeLeverageOf(
    pagesText: ToolPagesText,
    engineText: EngineText,
    fundedHorizonDays: number,
    result: SimOutputs,
): null | number {
    const model = attemptEconomicsCardModel(
        pagesText,
        engineText,
        result,
        fundedHorizonDays,
    );
    return model.economics === null || model.economics.attemptCost <= 0
        ? null
        : model.economics.expectedNetPerAttempt.value /
              model.economics.attemptCost;
}
function gainToPainBench(v: number): RatioBench {
    if (v > 1.5) return RatioBench.Strong;
    return v > 1 ? RatioBench.Acceptable : RatioBench.Losing;
}
function kellyIndexItem(
    { format, t }: ToolsText,
    basis: string,
    index: KellyIndex | null,
    hasEdge: boolean,
): StatStripItem {
    if (index === null) {
        return {
            ...knownCaption(hasEdge ? basis : undefined),
            id: 'kelly-index',
            label: t('strategyAnalysis.kellyIndex'),
            value: null,
        };
    }
    switch (index.status) {
        case KellyIndexStatus.NoEdge: {
            return {
                id: 'kelly-index',
                label: t('strategyAnalysis.kellyIndex'),
                value: t('strategyAnalysis.noEdge'),
            };
        }
        case KellyIndexStatus.NotApplicable: {
            return {
                id: 'kelly-index',
                label: t('strategyAnalysis.kellyIndex'),
                value: <MissingValue reason={t('missingReason.noTrade')} />,
            };
        }
        case KellyIndexStatus.Sized: {
            return {
                caption: basis,
                id: 'kelly-index',
                label: t('strategyAnalysis.kellyIndex'),
                value: t('strategyAnalysis.kellyIndexValue', {
                    ratio: format.number(index.value, 2),
                }),
            };
        }
    }
}
function netRToPassOf(
    { plan, riskPerTrade }: SimInputs,
    result: Pick<SimOutputs, 'profitTarget'>,
): null | number {
    if (plan.isInstantFunded) return null;
    const required = requiredR(
        dollars(result.profitTarget),
        dollars(riskPerTrade),
    );
    return required.value;
}

function omegaBench(v: number): RatioBench {
    if (v > 2) return RatioBench.Strong;
    return v > 1 ? RatioBench.Acceptable : RatioBench.Losing;
}

function pfBench(v: number): RatioBench {
    if (v > 1.5) return RatioBench.Healthy;
    return v > 1 ? RatioBench.Marginal : RatioBench.Losing;
}

function ratioFigures(
    { copyAccounts, fundedHorizonDays }: SimInputs,
    result: SimOutputs,
) {
    const accounts = resolveCopyAccounts(copyAccounts);
    const {
        accountSize,
        expectedMonthlyNet,
        expectedNet,
        finalBalances,
        maxDrawdownP50,
        profitFactor,
    } = result;
    const perAccountMonthlyNet = expectedMonthlyNet / accounts;
    const perAccountNet = expectedNet / accounts;

    const monthsInHorizon = fundedHorizonDays / 21;
    const monthlyReturns = finalBalances.map(
        (b) => (b - accountSize) / accountSize / monthsInHorizon,
    );
    const meanMonthly =
        monthlyReturns.reduce((s, v) => s + v, 0) /
        (monthlyReturns.length || 1);
    const sdMonthly = standardDeviation(monthlyReturns);
    const sharpe =
        sdMonthly > 0 ? (meanMonthly / sdMonthly) * Math.sqrt(12) : 0;

    const annualizedReturn = (perAccountMonthlyNet / accountSize) * 12;
    const maxDDFraction = maxDrawdownP50 / accountSize;
    const calmar = maxDDFraction > 0 ? annualizedReturn / maxDDFraction : 0;
    const recovery = maxDrawdownP50 > 0 ? perAccountNet / maxDrawdownP50 : 0;

    const gains = finalBalances.reduce(
        (s, b) => s + Math.max(b - accountSize, 0),
        0,
    );
    const losses = finalBalances.reduce(
        (s, b) => s + Math.max(accountSize - b, 0),
        0,
    );
    const omega = losses > 0 ? gains / losses : gains > 0 ? Infinity : 1;

    const downsideSumSq = monthlyReturns.reduce(
        (s, r) => s + (r < 0 ? r * r : 0),
        0,
    );
    const downsideDevelopment = Math.sqrt(
        downsideSumSq / (monthlyReturns.length || 1),
    );
    const sortino =
        downsideDevelopment > 0
            ? (meanMonthly / downsideDevelopment) * Math.sqrt(12)
            : 0;

    const sumPos = monthlyReturns.reduce((s, r) => s + Math.max(r, 0), 0);
    const sumNeg = monthlyReturns.reduce(
        (s, r) => s + Math.abs(Math.min(r, 0)),
        0,
    );
    const gainToPain = sumNeg > 0 ? sumPos / sumNeg : sumPos > 0 ? Infinity : 1;

    const ulcerSquares: number[] = [];
    for (const curve of result.sampleDrawdownCurves) {
        for (const fall of curve) {
            ulcerSquares.push(((fall / accountSize) * 100) ** 2);
        }
    }
    const ulcerIndex =
        ulcerSquares.length > 0
            ? Math.sqrt(
                  ulcerSquares.reduce((s, v) => s + v, 0) / ulcerSquares.length,
              )
            : 0;

    return {
        calmar,
        gainToPain,
        omega,
        profitFactor,
        recovery,
        sharpe,
        sortino,
        ulcerIndex,
    };
}

function ratioItem({
    bench,
    id,
    label,
    value,
}: RatioItemOptions): StatStripItem {
    return {
        caption: bench,
        id,
        label,
        value,
    };
}

function riskAdjustedRatioBench(v: number): RatioBench {
    if (v > 2) return RatioBench.Excellent;
    if (v > 1) return RatioBench.Good;
    return v > 0.5 ? RatioBench.Acceptable : RatioBench.Poor;
}

function SectionHeader({
    description,
    title,
}: {
    description: string;
    title: string;
}) {
    return (
        <PanelSubheading className="mb-3" info={description}>
            {title}
        </PanelSubheading>
    );
}

function strategyFigures(
    pagesText: ToolPagesText,
    engineText: EngineText,
    baseInputs: SimInputs,
    result: SimOutputs,
) {
    return {
        averageTrade: averageTradeSize(baseInputs, result),
        breakdown: breakdownFigures(baseInputs, result),
        edge: edgeFigures(baseInputs, result),
        edgeLeverage: edgeLeverageOf(
            pagesText,
            engineText,
            baseInputs.fundedHorizonDays,
            result,
        ),
        kelly: kellySizing(baseInputs, {
            averageRiskPerTrade: result.averageRiskPerTrade,
            riskBasis: baseInputs.plan.drawdown.amount,
        }),
        netRToPass: netRToPassOf(baseInputs, result),
        ratios: ratioFigures(baseInputs, result),
        result,
    };
}

function ulcerBench(v: number): UlcerBench {
    if (v < 3) return UlcerBench.LowPain;
    return v < 8 ? UlcerBench.Moderate : UlcerBench.HighPain;
}

function zScoreItems(
    { format, t }: ToolsText,
    edge: null | Pick<EdgeFigures, 'minTrades' | 'zScore'>,
    hasEdge: boolean,
): StatStripItem[] {
    if (edge === null) {
        return [
            {
                id: 'z-score',
                label: t('strategyAnalysis.zScore'),
                value: null,
            },
            ...(hasEdge
                ? [
                      {
                          id: 'min-trades',
                          label: t('strategyAnalysis.minTrades'),
                          value: null,
                      },
                  ]
                : []),
        ];
    }
    const { minTrades, zScore } = edge;
    if (zScore === null) {
        return [
            {
                id: 'z-score',
                label: t('strategyAnalysis.zScore'),
                value: hasEdge ? (
                    <MissingValue reason={t('missingReason.noPass')} />
                ) : (
                    t('strategyAnalysis.noEdge')
                ),
            },
        ];
    }
    return [
        {
            caption: t(`strategyAnalysis.zLevel.${zLevel(zScore)}`),
            id: 'z-score',
            label: t('strategyAnalysis.zScore'),
            value: format.number(zScore, 2),
        },
        {
            id: 'min-trades',
            label: t('strategyAnalysis.minTrades'),
            value: (
                <ValueOrMissing
                    reason={t('missingReason.edge')}
                    value={minTrades === null ? null : String(minTrades)}
                />
            ),
        },
    ];
}
