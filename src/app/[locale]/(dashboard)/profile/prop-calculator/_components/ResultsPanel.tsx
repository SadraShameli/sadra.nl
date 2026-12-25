'use client';

import { Pin, PinOff } from 'lucide-react';
import { type ReactNode } from 'react';

import { PanelSubheading } from '~/components/PanelSubheading';
import { SampledSentence } from '~/components/SampledText';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Card, CardContent } from '~/components/ui/card';
import { Toggle } from '~/components/ui/toggle';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import { type Plan, type SimOutputs } from '~/lib/prop-calculator';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';

import { readyValue } from './bankroll/bankrollStatItems';
import { DeferredDistributionChart } from './DeferredDistributionChart';
import AttemptEconomicsCard from './economics/AttemptEconomicsCard';
import { attemptEconomicsCardModel } from './economics/attemptEconomicsModel';
import { describeFirstPayoutGate } from './firstPayoutGate';
import { kpiDescription } from './kpiDescriptions';
import { SAMPLE_AMOUNT, SAMPLE_SHARE } from './pendingSamples';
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
    pendingSub?: ReactNode;
    sub: ReactNode;
    value: ReactNode;
}

interface ResultsPanelProperties {
    fundedHorizonDays?: number;
    isPending: boolean;
    maxAttempts?: number;
    onPin: () => void;
    onUnpin: () => void;
    pinned: null | SimOutputs;
    plan: Plan;
    result: null | SimOutputs;
}

export default function ResultsPanel({
    fundedHorizonDays,
    isPending,
    maxAttempts = 1,
    onPin,
    onUnpin,
    pinned,
    plan,
    result: latest,
}: ResultsPanelProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const pagesText = useText('propToolPages');
    const engineText = useText('propEngine');
    const attemptEconomics =
        latest === null || fundedHorizonDays === undefined
            ? null
            : attemptEconomicsCardModel(
                  pagesText,
                  engineText,
                  latest,
                  fundedHorizonDays,
              );
    const dEvalPass =
        pinned && latest
            ? format.delta(
                  latest.evalPassProbability,
                  pinned.evalPassProbability,
                  'percent',
              )
            : null;
    const dFundedSurvival =
        pinned && latest
            ? format.delta(
                  latest.fundedSurvivalProbability,
                  pinned.fundedSurvivalProbability,
                  'percent',
              )
            : null;
    const dCost =
        pinned && latest
            ? format.delta(
                  latest.expectedTotalCost,
                  pinned.expectedTotalCost,
                  'currency',
              )
            : null;
    const dDays =
        pinned && latest
            ? format.delta(
                  latest.expectedDaysToPass,
                  pinned.expectedDaysToPass,
                  'days',
              )
            : null;
    const dNet =
        pinned && latest
            ? format.delta(
                  latest.expectedMonthlyNet,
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
    const isShowCycleEconomics =
        latest === null ? maxAttempts > 1 : latest.expectedAttempts > 1.01;
    const show = (write: (ready: SimOutputs) => ReactNode) =>
        readyValue(latest, write);
    const minDaysText =
        plan.minTradingDays === 0
            ? t('results.noMinDays')
            : t('results.minDays', {
                  days: format.days(plan.minTradingDays),
              });
    const sampleAmount = format.currency(SAMPLE_AMOUNT);
    const sampleShare = format.percent(SAMPLE_SHARE);

    return (
        <ToolPanel
            actions={
                <Toggle
                    className="h-7 gap-1.5 px-2 text-xs"
                    disabled={latest === null}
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
                          size: format.compactCurrency(pinned.accountSize),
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
                    isLoading={latest === null}
                    items={[
                        kpiItem(toolsText, {
                            delta: dEvalPass,
                            id: 'eval-pass',
                            info: (
                                <>
                                    <p>
                                        {kpiDescription(pagesText, 'evalPass')}
                                    </p>
                                    {show((result) => (
                                        <p className="mt-2 text-xs tabular-nums">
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
                                    ))}
                                </>
                            ),
                            label: t('column.evalPass'),
                            pendingSub: (
                                <SampledSentence
                                    write={(sampled) =>
                                        t('results.outcomeSub', {
                                            bust: sampled(sampleShare),
                                            timeout: sampled(sampleShare),
                                        })
                                    }
                                />
                            ),
                            sub: show((result) =>
                                t('results.outcomeSub', {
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
                            ),
                            value: show((result) =>
                                shareOfTrialsText(
                                    format,
                                    result,
                                    result.evalPassProbability,
                                ),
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
                                    {show((result) => (
                                        <p className="mt-2 text-xs tabular-nums">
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
                                    ))}
                                </>
                            ),
                            label: t('column.fundedSurvive'),
                            pendingSub: (
                                <SampledSentence
                                    write={(sampled) =>
                                        t('results.fundedSurviveSub', {
                                            busted: sampled(sampleShare),
                                        })
                                    }
                                />
                            ),
                            sub: show((result) =>
                                t('results.fundedSurviveSub', {
                                    busted: shareOfTrialsText(
                                        format,
                                        result,
                                        result.fundedBustProbability,
                                    ),
                                }),
                            ),
                            value: show((result) =>
                                shareOfTrialsText(
                                    format,
                                    result,
                                    result.fundedSurvivalProbability,
                                ),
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
                                    {show((result) => (
                                        <p className="mt-2 text-xs tabular-nums">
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
                                    ))}
                                </>
                            ),
                            label: t('results.avgDaysToPass'),
                            ...knownSub(minDaysText),
                            value: show((result) => (
                                <ValueOrMissing
                                    reason={t('missingReason.noPassDays')}
                                    value={format.days(
                                        result.expectedDaysToPass,
                                    )}
                                />
                            )),
                        }),
                        kpiItem(toolsText, {
                            delta: dCostInverted,
                            id: 'total-cost',
                            info:
                                latest === null ? (
                                    <p>
                                        {kpiDescription(pagesText, 'totalCost')}
                                    </p>
                                ) : (
                                    <CostBreakdownBody
                                        plan={plan}
                                        result={latest}
                                    />
                                ),
                            label: t('results.totalCost'),
                            pendingSub: (
                                <SampledSentence
                                    write={(sampled) =>
                                        t('results.p90Budget', {
                                            amount: sampled(sampleAmount),
                                        })
                                    }
                                />
                            ),
                            sub: show((result) =>
                                t('results.p90Budget', {
                                    amount: format.currency(
                                        result.expectedSpendP90,
                                    ),
                                }),
                            ),
                            value: show((result) =>
                                format.currency(result.expectedTotalCost),
                            ),
                        }),
                        kpiItem(toolsText, {
                            id: 'first-payout',
                            info: (
                                <p>
                                    {kpiDescription(pagesText, 'firstPayout')}
                                </p>
                            ),
                            label: t('results.firstPayout'),
                            ...knownSub(
                                describeFirstPayoutGate(
                                    toolsText,
                                    engineText,
                                    plan,
                                ),
                            ),
                            value: show((result) => (
                                <ValueOrMissing
                                    reason={t('missingReason.noPayout')}
                                    value={
                                        result.expectedFirstPayoutDay > 0
                                            ? t('results.firstPayoutDay', {
                                                  day: format.number(
                                                      result.expectedFirstPayoutDay,
                                                      0,
                                                  ),
                                              })
                                            : null
                                    }
                                />
                            )),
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
                                    {show((result) => (
                                        <p className="mt-2 text-xs tabular-nums">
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
                                    ))}
                                </>
                            ),
                            label: t('results.monthlyNet'),
                            pendingSub: (
                                <SampledSentence
                                    write={(sampled) =>
                                        t('results.monthlyNetSub', {
                                            amount: sampled(sampleAmount),
                                        })
                                    }
                                />
                            ),
                            sub: show((result) =>
                                t('results.monthlyNetSub', {
                                    amount: format.currency(
                                        result.expectedGrossPayout,
                                    ),
                                }),
                            ),
                            value: show((result) =>
                                format.currency(result.expectedMonthlyNet),
                            ),
                        }),
                        ...(fundedHorizonDays === undefined
                            ? []
                            : [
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
                                              {attemptEconomics?.formula && (
                                                  <p className="mt-2 text-xs tabular-nums">
                                                      {attemptEconomics.formula}
                                                  </p>
                                              )}
                                          </>
                                      ),
                                      label: t('results.evPerAttempt'),
                                      ...knownSub(t('results.evPerAttemptSub')),
                                      value: (
                                          <ValueOrMissing
                                              reason={t(
                                                  'missingReason.attemptValue',
                                              )}
                                              value={
                                                  attemptEconomics?.economics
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
                              ]),
                    ]}
                />
            </div>

            <div>
                <PanelSubheading as="h4" className="mb-2">
                    {t('results.tradingEdge')}
                </PanelSubheading>
                <StatStrip
                    isLoading={latest === null}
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
                                    {show((result) => (
                                        <p className="mt-2 text-xs tabular-nums">
                                            {t('results.p50p95', {
                                                p50: format.streak(
                                                    result.maxLosingStreakP50,
                                                ),
                                                p95: format.streak(
                                                    result.maxLosingStreakP95,
                                                ),
                                            })}
                                        </p>
                                    ))}
                                </>
                            ),
                            label: t('results.maxLosingStreak'),
                            ...knownSub(t('results.maxLosingStreakSub')),
                            value: show(
                                (result) =>
                                    `${format.streak(result.maxLosingStreakP50)} / ${format.streak(result.maxLosingStreakP95)}`,
                            ),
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
                            ...knownSub(t('results.bustBeforePassingSub')),
                            value: show((result) =>
                                shareOfTrialsText(
                                    format,
                                    result,
                                    result.bustProbability,
                                ),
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
                            pendingSub: (
                                <SampledSentence
                                    write={(sampled) =>
                                        t('results.risk5LossesSub', {
                                            percent: sampled(sampleShare),
                                        })
                                    }
                                />
                            ),
                            sub: show((result) =>
                                result.risk10LossesPercent > 0.05
                                    ? t('results.risk5LossesSub', {
                                          percent: shareOfTrialsText(
                                              format,
                                              result,
                                              result.risk10LossesPercent,
                                          ),
                                      })
                                    : t('results.risk5LossesRare'),
                            ),
                            value: show((result) =>
                                shareOfTrialsText(
                                    format,
                                    result,
                                    result.risk5LossesPercent,
                                ),
                            ),
                        }),
                        kpiItem(toolsText, {
                            id: 'roi-on-cost',
                            info: (
                                <p>{kpiDescription(pagesText, 'roiOnCost')}</p>
                            ),
                            label: t('results.roiOnCost'),
                            pendingSub: (
                                <SampledSentence
                                    write={(sampled) =>
                                        t('results.roiOnCostSub', {
                                            amount: sampled(sampleAmount),
                                        })
                                    }
                                />
                            ),
                            sub: show((result) =>
                                t('results.roiOnCostSub', {
                                    amount: format.currency(result.expectedNet),
                                }),
                            ),
                            value: show((result) => (
                                <ValueOrMissing
                                    reason={t('missingReason.noCostRoi')}
                                    value={format.optionalPercent(
                                        result.roiOnCost.value,
                                    )}
                                />
                            )),
                        }),
                        kpiItem(toolsText, {
                            id: 'trades-per-pass',
                            info: (
                                <p>
                                    {kpiDescription(pagesText, 'tradesPerPass')}
                                </p>
                            ),
                            label: t('results.tradesPerPass'),
                            ...knownSub(t('results.tradesPerPassSub')),
                            value: show((result) => (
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
                            )),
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
                                    {show((result) => (
                                        <p className="mt-2 text-xs tabular-nums">
                                            {t('results.p50p95', {
                                                p50: format.currency(
                                                    result.maxDrawdownP50,
                                                ),
                                                p95: format.currency(
                                                    result.maxDrawdownP95,
                                                ),
                                            })}
                                        </p>
                                    ))}
                                </>
                            ),
                            label: t('results.maxDrawdown'),
                            sub: show((result) =>
                                t('results.p50', {
                                    value: format.currency(
                                        result.maxDrawdownP50,
                                    ),
                                }),
                            ),
                            value: show((result) =>
                                format.currency(result.maxDrawdownP95),
                            ),
                        }),
                    ]}
                />
            </div>

            {fundedHorizonDays !== undefined && (
                <AttemptEconomicsCard
                    fundedHorizonDays={fundedHorizonDays}
                    model={attemptEconomics}
                />
            )}

            {(latest === null ||
                latest.fundedPayoutCountDistribution.length > 0) && (
                <div>
                    <PanelSubheading as="h4" className="mb-2">
                        {t('results.payoutsPerFunded')}
                    </PanelSubheading>
                    <DeferredDistributionChart
                        caption={t('results.payoutsPerFundedCaption')}
                        distribution={
                            latest?.fundedPayoutCountDistribution ?? null
                        }
                        halfThreshold={false}
                        hasOpenEnd
                    />
                </div>
            )}

            {isShowCycleEconomics && (
                <div>
                    <PanelSubheading as="h4" className="mb-2">
                        {t('results.cycleEconomics')}
                    </PanelSubheading>
                    <StatStrip
                        isLoading={latest === null}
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
                                        {show((result) => (
                                            <p className="mt-2 text-xs tabular-nums">
                                                {t('results.meanP90', {
                                                    mean: format.number(
                                                        result.expectedAttempts,
                                                        2,
                                                    ),
                                                    p90: format.number(
                                                        result.expectedAttemptsP90,
                                                        0,
                                                    ),
                                                })}
                                            </p>
                                        ))}
                                    </>
                                ),
                                label: t('results.attempts'),
                                sub: show((result) =>
                                    t('results.p90', {
                                        value: format.number(
                                            result.expectedAttemptsP90,
                                            0,
                                        ),
                                    }),
                                ),
                                value: show((result) =>
                                    format.number(result.expectedAttempts, 2),
                                ),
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
                                        {show((result) => (
                                            <p className="mt-2 text-xs tabular-nums">
                                                {t('results.meanP90', {
                                                    mean: format.currency(
                                                        result.expectedGrossSpend,
                                                    ),
                                                    p90: format.currency(
                                                        result.expectedSpendP90,
                                                    ),
                                                })}
                                            </p>
                                        ))}
                                    </>
                                ),
                                label: t('results.grossSpend'),
                                sub: show((result) =>
                                    t('results.p90BudgetColon', {
                                        amount: format.currency(
                                            result.expectedSpendP90,
                                        ),
                                    }),
                                ),
                                value: show((result) =>
                                    format.currency(result.expectedGrossSpend),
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
                                ...knownSub(t('results.breakEvenSub')),
                                value: show((result) =>
                                    format.currency(
                                        result.breakEvenFundedProfit,
                                    ),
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
                <CardContent className="flex flex-col gap-1 px-2 text-xs tabular-nums">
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

function knownSub(
    text: ReactNode,
): Pick<KpiItemProperties, 'pendingSub' | 'sub'> {
    return { pendingSub: text, sub: text };
}

function kpiItem(
    { t }: ToolsText,
    { delta, id, info, label, pendingSub, sub, value }: KpiItemProperties,
): StatStripItem {
    return {
        caption: (
            <>
                {sub}
                {delta && (
                    <span className="mt-0.5 block tabular-nums">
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
        pendingCaption: pendingSub,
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
    return `${format.currency(listedPerTrial)} → ${format.currency(perTrial)}`;
}
