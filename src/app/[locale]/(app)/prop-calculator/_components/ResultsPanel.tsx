'use client';

import { Pin, PinOff } from 'lucide-react';
import { type ReactNode } from 'react';

import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Card, CardContent } from '~/components/ui/card';
import { Toggle } from '~/components/ui/toggle';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import { type Plan, type SimOutputs } from '~/lib/prop-calculator';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';

import { DeferredDistributionChart } from './DeferredDistributionChart';
import AttemptEconomicsCard from './economics/AttemptEconomicsCard';
import { attemptEconomicsCardModel } from './economics/attemptEconomicsModel';
import { describeFirstPayoutGate } from './firstPayoutGate';
import { kpiDescription } from './kpiDescriptions';
import { type ToolsText } from './ToolsText';
import { ValueOrMissing } from './ValueOrMissing';

enum CostRow {
    Activation = 'activation',
    EvalFee = 'evalFee',
    FundedResetFees = 'fundedResetFees',
    ResetFees = 'resetFees',
    Subscription = 'subscription',
}

interface CostBreakdownBodyProperties {
    plan: Plan;
    result: SimOutputs;
}

interface DeltaChip {
    positive: boolean | null;
    text: string;
}

interface KpiItemProperties {
    delta?: DeltaChip | null;
    id: string;
    info: ReactNode;
    label: string;
    sub: string;
    value: ReactNode;
}

interface ResultsPanelProperties {
    fundedHorizonDays?: number;
    isPending: boolean;
    onPin: () => void;
    onUnpin: () => void;
    pinned: null | SimOutputs;
    plan: Plan;
    result: SimOutputs;
}

export default function ResultsPanel({
    fundedHorizonDays,
    isPending,
    onPin,
    onUnpin,
    pinned,
    plan,
    result,
}: ResultsPanelProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const pagesText = useText('propToolPages');
    const engineText = useText('propEngine');
    const attemptEconomics =
        fundedHorizonDays === undefined
            ? null
            : attemptEconomicsCardModel(
                  pagesText,
                  engineText,
                  result,
                  fundedHorizonDays,
              );
    const dEvalPass = pinned
        ? format.delta(
              result.evalPassProbability,
              pinned.evalPassProbability,
              'percent',
          )
        : null;
    const dFundedSurvival = pinned
        ? format.delta(
              result.fundedSurvivalProbability,
              pinned.fundedSurvivalProbability,
              'percent',
          )
        : null;
    const dCost = pinned
        ? format.delta(
              result.expectedTotalCost,
              pinned.expectedTotalCost,
              'currency',
          )
        : null;
    const dDays = pinned
        ? format.delta(
              result.expectedDaysToPass,
              pinned.expectedDaysToPass,
              'days',
          )
        : null;
    const dNet = pinned
        ? format.delta(
              result.expectedMonthlyNet,
              pinned.expectedMonthlyNet,
              'currency',
          )
        : null;
    const dCostInverted = dCost
        ? {
              positive: dCost.positive === null ? null : !dCost.positive,
              text: dCost.text,
          }
        : null;
    const dDaysInverted = dDays
        ? {
              positive: dDays.positive === null ? null : !dDays.positive,
              text: dDays.text,
          }
        : null;
    const isShowCycleEconomics = result.expectedAttempts > 1.01;

    return (
        <ToolPanel
            actions={
                <Toggle
                    className="h-7 gap-1.5 px-2 text-xs"
                    onPressedChange={(isPressed) =>
                        isPressed ? onPin() : onUnpin()
                    }
                    pressed={pinned !== null}
                    size="sm"
                    variant="outline"
                >
                    {pinned ? (
                        <>
                            <PinOff className="size-3.5" />
                            {t('results.unpin')}
                        </>
                    ) : (
                        <>
                            <Pin className="size-3.5" />
                            {t('results.pin')}
                        </>
                    )}
                </Toggle>
            }
            className="app-prop-calculator__results"
            data-state={isPending ? 'pending' : 'idle'}
            description={
                pinned
                    ? t('results.pinned', {
                          size: format.count(pinned.accountSize),
                      })
                    : t('results.pinHint')
            }
            isComputing={isPending}
            title={t('results.title')}
            titleAs="h3"
        >
            <div>
                <PanelSubheading as="h4" className="mb-2">
                    {t('results.outcome')}
                </PanelSubheading>
                <StatStrip
                    items={[
                        kpiItem(toolsText, {
                            delta: dEvalPass,
                            id: 'eval-pass',
                            info: (
                                <>
                                    <p>
                                        {kpiDescription(pagesText, 'evalPass')}
                                    </p>
                                    <p className="mt-2 font-mono text-xs">
                                        {t('results.outcomeInfo', {
                                            bust: shareOfTrialsText(
                                                format,
                                                result,
                                                result.bustProbability,
                                            ),
                                            bustedFunded: shareOfTrialsText(
                                                format,
                                                result,
                                                result.fundedBustProbability,
                                            ),
                                            pass: shareOfTrialsText(
                                                format,
                                                result,
                                                result.evalPassProbability,
                                            ),
                                            survive: shareOfTrialsText(
                                                format,
                                                result,
                                                result.fundedSurvivalProbability,
                                            ),
                                            timeout: shareOfTrialsText(
                                                format,
                                                result,
                                                result.timeoutProbability,
                                            ),
                                        })}
                                    </p>
                                </>
                            ),
                            label: t('column.evalPass'),
                            sub: t('results.outcomeSub', {
                                bust: shareOfTrialsText(
                                    format,
                                    result,
                                    result.bustProbability,
                                ),
                                timeout: shareOfTrialsText(
                                    format,
                                    result,
                                    result.timeoutProbability,
                                ),
                            }),
                            value: shareOfTrialsText(
                                format,
                                result,
                                result.evalPassProbability,
                            ),
                        }),
                        kpiItem(toolsText, {
                            delta: dFundedSurvival,
                            id: 'funded-survive',
                            info: (
                                <>
                                    <p>
                                        {kpiDescription(
                                            pagesText,
                                            'fundedSurvival',
                                        )}
                                    </p>
                                    <p className="mt-2 font-mono text-xs">
                                        {t('results.fundedSurviveInfo', {
                                            busted: shareOfTrialsText(
                                                format,
                                                result,
                                                result.fundedBustProbability,
                                            ),
                                            survived: shareOfTrialsText(
                                                format,
                                                result,
                                                result.fundedSurvivalProbability,
                                            ),
                                        })}
                                    </p>
                                </>
                            ),
                            label: t('column.fundedSurvive'),
                            sub: t('results.fundedSurviveSub', {
                                busted: shareOfTrialsText(
                                    format,
                                    result,
                                    result.fundedBustProbability,
                                ),
                            }),
                            value: shareOfTrialsText(
                                format,
                                result,
                                result.fundedSurvivalProbability,
                            ),
                        }),
                        kpiItem(toolsText, {
                            delta: dDaysInverted,
                            id: 'avg-days-to-pass',
                            info: (
                                <>
                                    <p>
                                        {kpiDescription(
                                            pagesText,
                                            'avgDaysToPass',
                                        )}
                                    </p>
                                    <p className="mt-2 font-mono text-xs">
                                        P25{' '}
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.noPassDays',
                                            )}
                                            value={format.days(
                                                result.daysToPassP25,
                                            )}
                                        />{' '}
                                        · P50{' '}
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.noPassDays',
                                            )}
                                            value={format.days(
                                                result.daysToPassP50,
                                            )}
                                        />{' '}
                                        · P75{' '}
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.noPassDays',
                                            )}
                                            value={format.days(
                                                result.daysToPassP75,
                                            )}
                                        />
                                    </p>
                                </>
                            ),
                            label: t('results.avgDaysToPass'),
                            sub:
                                plan.minTradingDays === 0
                                    ? t('results.noMinDays')
                                    : t('results.minDays', {
                                          days: String(plan.minTradingDays),
                                      }),
                            value: (
                                <ValueOrMissing
                                    reason={t('missingReason.noPassDays')}
                                    value={format.days(
                                        result.expectedDaysToPass,
                                    )}
                                />
                            ),
                        }),
                        kpiItem(toolsText, {
                            delta: dCostInverted,
                            id: 'total-cost',
                            info: (
                                <CostBreakdownBody
                                    plan={plan}
                                    result={result}
                                />
                            ),
                            label: t('results.totalCost'),
                            sub: t('results.p90Budget', {
                                amount: format.currency(
                                    result.expectedSpendP90,
                                ),
                            }),
                            value: format.currency(result.expectedTotalCost),
                        }),
                        kpiItem(toolsText, {
                            id: 'first-payout',
                            info: (
                                <p>
                                    {kpiDescription(pagesText, 'firstPayout')}
                                </p>
                            ),
                            label: t('results.firstPayout'),
                            sub: describeFirstPayoutGate(
                                toolsText,
                                engineText,
                                plan,
                            ),
                            value: (
                                <ValueOrMissing
                                    reason={t('missingReason.noPayout')}
                                    value={
                                        result.expectedFirstPayoutDay > 0
                                            ? t('results.firstPayoutDay', {
                                                  day: format.fixed(
                                                      result.expectedFirstPayoutDay,
                                                      0,
                                                  ),
                                              })
                                            : null
                                    }
                                />
                            ),
                        }),
                        kpiItem(toolsText, {
                            delta: dNet,
                            id: 'monthly-net',
                            info: (
                                <>
                                    <p>
                                        {kpiDescription(
                                            pagesText,
                                            'monthlyNet',
                                        )}
                                    </p>
                                    <p className="mt-2 font-mono text-xs">
                                        {result.copyAccounts > 1
                                            ? t(
                                                  'results.monthlyNetInfoCopies',
                                                  {
                                                      accounts: String(
                                                          result.copyAccounts,
                                                      ),
                                                      cost: format.currency(
                                                          result.expectedTotalCost,
                                                      ),
                                                      gross: format.currency(
                                                          result.expectedGrossPayout,
                                                      ),
                                                      net: format.currency(
                                                          result.expectedNet,
                                                      ),
                                                  },
                                              )
                                            : t('results.monthlyNetInfo', {
                                                  cost: format.currency(
                                                      result.expectedTotalCost,
                                                  ),
                                                  gross: format.currency(
                                                      result.expectedGrossPayout,
                                                  ),
                                                  net: format.currency(
                                                      result.expectedNet,
                                                  ),
                                              })}
                                    </p>
                                </>
                            ),
                            label: t('results.monthlyNet'),
                            sub: t('results.monthlyNetSub', {
                                amount: format.currency(
                                    result.expectedGrossPayout,
                                ),
                            }),
                            value: format.currency(result.expectedMonthlyNet),
                        }),
                        ...(attemptEconomics
                            ? [
                                  kpiItem(toolsText, {
                                      id: 'ev-per-attempt',
                                      info: (
                                          <>
                                              <p>
                                                  {kpiDescription(
                                                      pagesText,
                                                      'evPerAttempt',
                                                  )}
                                              </p>
                                              {attemptEconomics.formula && (
                                                  <p className="mt-2 font-mono text-xs">
                                                      {attemptEconomics.formula}
                                                  </p>
                                              )}
                                          </>
                                      ),
                                      label: t('results.evPerAttempt'),
                                      sub: t('results.evPerAttemptSub'),
                                      value: (
                                          <ValueOrMissing
                                              reason={t(
                                                  'missingReason.attemptValue',
                                              )}
                                              value={
                                                  attemptEconomics.economics
                                                      ? format.currency(
                                                            attemptEconomics
                                                                .economics
                                                                .expectedNetPerAttempt
                                                                .value,
                                                        )
                                                      : null
                                              }
                                          />
                                      ),
                                  }),
                              ]
                            : []),
                    ]}
                />
            </div>

            <div>
                <PanelSubheading as="h4" className="mb-2">
                    {t('results.tradingEdge')}
                </PanelSubheading>
                <StatStrip
                    items={[
                        kpiItem(toolsText, {
                            id: 'max-losing-streak',
                            info: (
                                <>
                                    <p>
                                        {kpiDescription(
                                            pagesText,
                                            'maxLosingStreak',
                                        )}
                                    </p>
                                    <p className="mt-2 font-mono text-xs">
                                        {t('results.p50p95', {
                                            p50: format.streak(
                                                result.maxLosingStreakP50,
                                            ),
                                            p95: format.streak(
                                                result.maxLosingStreakP95,
                                            ),
                                        })}
                                    </p>
                                </>
                            ),
                            label: t('results.maxLosingStreak'),
                            sub: 'P50 / P95',
                            value: `${format.streak(result.maxLosingStreakP50)} / ${format.streak(result.maxLosingStreakP95)}`,
                        }),
                        kpiItem(toolsText, {
                            id: 'bust-before-passing',
                            info: (
                                <p>
                                    {kpiDescription(
                                        pagesText,
                                        'bustBeforePassing',
                                    )}
                                </p>
                            ),
                            label: t('results.bustBeforePassing'),
                            sub: t('results.bustBeforePassingSub'),
                            value: shareOfTrialsText(
                                format,
                                result,
                                result.bustProbability,
                            ),
                        }),
                        kpiItem(toolsText, {
                            id: 'risk-5-losses',
                            info: (
                                <p>
                                    {kpiDescription(pagesText, 'risk5Losses')}
                                </p>
                            ),
                            label: t('results.risk5Losses'),
                            sub:
                                result.risk10LossesPercent > 0.05
                                    ? t('results.risk5LossesSub', {
                                          percent: shareOfTrialsText(
                                              format,
                                              result,
                                              result.risk10LossesPercent,
                                          ),
                                      })
                                    : t('results.risk5LossesRare'),
                            value: shareOfTrialsText(
                                format,
                                result,
                                result.risk5LossesPercent,
                            ),
                        }),
                        kpiItem(toolsText, {
                            id: 'roi-on-cost',
                            info: (
                                <p>{kpiDescription(pagesText, 'roiOnCost')}</p>
                            ),
                            label: t('results.roiOnCost'),
                            sub: t('results.roiOnCostSub', {
                                amount: format.currency(result.expectedNet),
                            }),
                            value: (
                                <ValueOrMissing
                                    reason={t('missingReason.noCostRoi')}
                                    value={format.optionalPercent(
                                        result.roiOnCost.value,
                                    )}
                                />
                            ),
                        }),
                        kpiItem(toolsText, {
                            id: 'trades-per-pass',
                            info: (
                                <p>
                                    {kpiDescription(pagesText, 'tradesPerPass')}
                                </p>
                            ),
                            label: t('results.tradesPerPass'),
                            sub: t('results.tradesPerPassSub'),
                            value: (
                                <ValueOrMissing
                                    reason={t('missingReason.noPass')}
                                    value={
                                        result.tradesPerSuccessfulAttempt > 0
                                            ? String(
                                                  Math.round(
                                                      result.tradesPerSuccessfulAttempt,
                                                  ),
                                              )
                                            : null
                                    }
                                />
                            ),
                        }),
                        kpiItem(toolsText, {
                            id: 'max-drawdown',
                            info: (
                                <>
                                    <p>
                                        {kpiDescription(
                                            pagesText,
                                            'maxDrawdown',
                                        )}
                                    </p>
                                    <p className="mt-2 font-mono text-xs">
                                        {t('results.p50p95', {
                                            p50: format.compactCurrency(
                                                result.maxDrawdownP50,
                                            ),
                                            p95: format.compactCurrency(
                                                result.maxDrawdownP95,
                                            ),
                                        })}
                                    </p>
                                </>
                            ),
                            label: t('results.maxDrawdown'),
                            sub: t('results.p50', {
                                value: format.compactCurrency(
                                    result.maxDrawdownP50,
                                ),
                            }),
                            value: format.compactCurrency(
                                result.maxDrawdownP95,
                            ),
                        }),
                    ]}
                />
            </div>

            {attemptEconomics && (
                <AttemptEconomicsCard model={attemptEconomics} />
            )}

            {result.fundedPayoutCountDistribution.length > 0 && (
                <div>
                    <PanelSubheading as="h4" className="mb-2">
                        {t('results.payoutsPerFunded')}
                    </PanelSubheading>
                    <DeferredDistributionChart
                        caption={t('results.payoutsPerFundedCaption')}
                        distribution={result.fundedPayoutCountDistribution}
                        halfThreshold={false}
                    />
                </div>
            )}

            {isShowCycleEconomics && (
                <div>
                    <PanelSubheading as="h4" className="mb-2">
                        {t('results.cycleEconomics')}
                    </PanelSubheading>
                    <StatStrip
                        items={[
                            kpiItem(toolsText, {
                                id: 'expected-attempts',
                                info: (
                                    <>
                                        <p>
                                            {kpiDescription(
                                                pagesText,
                                                'expectedAttempts',
                                            )}
                                        </p>
                                        <p className="mt-2 font-mono text-xs">
                                            {t('results.meanP90', {
                                                mean: format.fixed(
                                                    result.expectedAttempts,
                                                    2,
                                                ),
                                                p90: format.fixed(
                                                    result.expectedAttemptsP90,
                                                    0,
                                                ),
                                            })}
                                        </p>
                                    </>
                                ),
                                label: t('results.attempts'),
                                sub: t('results.p90', {
                                    value: format.fixed(
                                        result.expectedAttemptsP90,
                                        0,
                                    ),
                                }),
                                value: format.fixed(result.expectedAttempts, 2),
                            }),
                            kpiItem(toolsText, {
                                id: 'gross-spend',
                                info: (
                                    <>
                                        <p>
                                            {kpiDescription(
                                                pagesText,
                                                'expectedSpend',
                                            )}
                                        </p>
                                        <p className="mt-2 font-mono text-xs">
                                            {t('results.meanP90', {
                                                mean: format.currency(
                                                    result.expectedGrossSpend,
                                                ),
                                                p90: format.currency(
                                                    result.expectedSpendP90,
                                                ),
                                            })}
                                        </p>
                                    </>
                                ),
                                label: t('results.grossSpend'),
                                sub: t('results.p90BudgetColon', {
                                    amount: format.currency(
                                        result.expectedSpendP90,
                                    ),
                                }),
                                value: format.currency(
                                    result.expectedGrossSpend,
                                ),
                            }),
                            kpiItem(toolsText, {
                                id: 'break-even',
                                info: (
                                    <p>
                                        {kpiDescription(pagesText, 'breakEven')}
                                    </p>
                                ),
                                label: t('results.breakEven'),
                                sub: t('results.breakEvenSub'),
                                value: format.currency(
                                    result.breakEvenFundedProfit,
                                ),
                            }),
                        ]}
                    />
                </div>
            )}
        </ToolPanel>
    );
}

function CostBreakdownBody({ plan, result }: CostBreakdownBodyProperties) {
    const { format, t } = useText('propTools');
    const pagesText = useText('propToolPages');
    const callback = result.costBreakdown;
    const evalListed = plan.fees.oneTimeEval;
    const activationListed = plan.fees.activation;
    const rows: { id: CostRow; value: string }[] = [];
    if (evalListed > 0) {
        rows.push({
            id: CostRow.EvalFee,
            value: perTrialFeeValue(
                format,
                evalListed,
                callback.perAccountEvalFee,
                callback.evalFee,
            ),
        });
    }
    if (activationListed > 0) {
        rows.push({
            id: CostRow.Activation,
            value: perTrialFeeValue(
                format,
                activationListed,
                callback.perAccountActivationFee,
                callback.activationFee,
            ),
        });
    }
    if (callback.subscriptionPerTrial > 0) {
        rows.push({
            id: CostRow.Subscription,
            value: format.currency(callback.subscriptionPerTrial),
        });
    }
    if (callback.resetFeesTotal > 0) {
        rows.push({
            id: CostRow.ResetFees,
            value: format.currency(callback.resetFeesTotal),
        });
    }
    if (callback.fundedResetFeesTotal > 0) {
        rows.push({
            id: CostRow.FundedResetFees,
            value: format.currency(callback.fundedResetFeesTotal),
        });
    }
    return (
        <div className="flex flex-col gap-1.5">
            <p>{kpiDescription(pagesText, 'totalCost')}</p>
            <Card className="mt-1 gap-1 py-2">
                <CardContent className="flex flex-col gap-1 px-2 font-mono text-xs tabular-nums">
                    {rows.map((row) => (
                        <div
                            className="flex items-center justify-between gap-3"
                            key={row.id}
                        >
                            <span className="text-muted-foreground">
                                {t(`results.${row.id}`)}
                            </span>
                            <span className="text-foreground">{row.value}</span>
                        </div>
                    ))}
                    <div className="mt-0.5 flex items-center justify-between gap-3 border-t border-border/40 pt-1 font-semibold">
                        <span>{t('results.totalAvg')}</span>
                        <span>{format.currency(result.expectedTotalCost)}</span>
                    </div>
                    {callback.subscriptionPerFundedAccount > 0 && (
                        <div className="mt-0.5 flex items-center justify-between gap-3 border-t border-border/40 pt-1">
                            <span className="text-muted-foreground">
                                {t('results.subscriptionPerFunded')}
                            </span>
                            <span className="text-foreground">
                                <ValueOrMissing
                                    reason={t('missingReason.noPassDays')}
                                    value={format.finiteCurrency(
                                        callback.subscriptionPerFundedAccount,
                                    )}
                                />
                            </span>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

function deltaVerdict({ positive }: DeltaChip): string {
    if (positive === null) return 'none';
    return positive ? 'better' : 'worse';
}

function kpiItem(
    { t }: ToolsText,
    { delta, id, info, label, sub, value }: KpiItemProperties,
): StatStripItem {
    return {
        caption: (
            <>
                {sub}
                {delta && (
                    <span className="mt-0.5 block font-mono tabular-nums">
                        {t('results.delta', {
                            delta: delta.text,
                            verdict: deltaVerdict(delta),
                        })}
                    </span>
                )}
            </>
        ),
        id,
        info,
        label,
        value,
    };
}

function perTrialFeeValue(
    format: LocaleFormat,
    listedPerAccount: number,
    perAccount: number,
    perTrial: number,
): string {
    if (Math.abs(listedPerAccount - perAccount) <= 0.01) {
        return format.currency(perTrial);
    }
    const listedPerTrial =
        perAccount > 0
            ? (perTrial * listedPerAccount) / perAccount
            : listedPerAccount;
    return `${format.compactCurrency(listedPerTrial)} → ${format.currency(perTrial)}`;
}
