'use client';

import { useQuery } from '@tanstack/react-query';
import { type ReactNode, useCallback, useMemo } from 'react';

import { useCalculatorInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { SAMPLE_COUNT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pendingSamples';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { SampledText } from '~/components/SampledText';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { FieldDescription, FieldRow } from '~/components/ui/field';
import { useSession } from '~/lib/auth/client';
import { useText } from '~/lib/i18n/useText';
import {
    type RealizedLossRisk,
    RealizedSampleKind,
} from '~/lib/prop-accounts/bankroll';
import { accountsPartText } from '~/lib/prop-accounts/core';
import {
    CENTS_PER_DOLLAR,
    type Dollars,
    fraction,
    type Fraction0to1,
} from '~/lib/prop-calculator';
import { type SampleThresholds } from '~/lib/prop-calculator/advisor';
import {
    bankrollAttempts,
    EconomicsReason,
    economicsReasonText,
    independentBatches,
    LOSS_RISK_DRAWS,
    type Quantity,
} from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { stableJson } from '~/lib/stableJson';
import { useTRPC } from '~/trpc/react';

import {
    bankrollBudgetCheck,
    BankrollBudgetCheckKind,
    bankrollBudgetShortText,
} from './bankrollBudgetCheck';
import { BankrollField } from './BankrollField';
import { BankrollNumberId } from './bankrollFields';
import {
    type BankrollBudgetPricing,
    bankrollBudgetPricing,
    bankrollDistributionBatchRequest,
    BankrollSetupStatus,
    type BankrollSetupSummary,
    bankrollSetupSummary,
} from './bankrollModel';
import {
    BankrollEmptyResult,
    BankrollRunFailure,
    isAwaitingToolsResult,
} from './BankrollRunStatus';
import { BankrollSection } from './BankrollSection';
import { readyValue } from './bankrollStatItems';
import { FoldedFields } from './FoldedFields';
import { isRulebookLoading, rulebookOwnerOf } from './rulebookSource';
import { useBankrollAttempts } from './useBankrollAttempts';
import { type BankrollFields } from './useBankrollFields';
import { useBankrollVariant } from './useBankrollVariant';
import {
    type RealizedBankrollRiskState,
    RealizedBankrollRiskStatus,
    useRealizedBankrollRisk,
} from './useRealizedBankrollRisk';
import { useToolsRequest } from './useToolsRequest';

interface RealizedRiskSectionProperties {
    budget: Dollars | null;
    costPerAttempt: number;
    lossThreshold: Fraction0to1 | null;
    samples: SampleThresholds;
    userId: string;
}

const MORE_FIELDS = [
    BankrollNumberId.MonthlyBudget,
    BankrollNumberId.RoundBudget,
    BankrollNumberId.Capacity,
    BankrollNumberId.PayoutLagDays,
] as const;

export function SetupCard({
    fields,
    payoutBasis,
}: {
    readonly fields: BankrollFields;
    readonly payoutBasis?: ReactNode;
}) {
    const { change, hasRefused, texts, values } = fields;
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const { format, t } = useText('propToolPages.bankroll.setup');
    const api = useTRPC();
    const { rulebook, rulebookSource, variant } = useBankrollVariant();
    const { outcomes: out, state: attemptsState } =
        useBankrollAttempts(variant);
    const { state: calculatorState } = useCalculatorInputs();
    const session = useSession();
    const userId = session.data?.user.id;
    const hasSession = userId !== undefined;
    const bankrollSummaryQuery = useQuery(
        api.propAccounts.bankroll.summary.queryOptions(undefined, {
            enabled: hasSession,
        }),
    );

    const rulebookThreshold = hasRefused([BankrollNumberId.LossThreshold])
        ? null
        : rulebook.bankroll.lossRiskThreshold;
    const lossThreshold =
        values.lossThreshold ??
        (rulebookThreshold === null ? null : fraction(rulebookThreshold));
    const summary = useMemo(
        () => (out === null ? null : bankrollSetupSummary(out, lossThreshold)),
        [lossThreshold, out],
    );

    const budget = values.bankroll;
    const budgetCheck =
        summary?.status === BankrollSetupStatus.Priced
            ? bankrollBudgetCheck(budget, summary.minimumBudget)
            : null;
    const canPrice =
        out !== null &&
        budget !== null &&
        (bankrollAttempts(out, budget) ?? 0) >= 1 &&
        summary?.status === BankrollSetupStatus.Priced;
    const { seed } = variant.base;
    const distributionKey = useMemo(
        () =>
            out === null
                ? null
                : stableJson({
                      costPerAttempt: out.costPerAttempt,
                      netValues: out.netValues,
                      seed,
                  }),
        [out, seed],
    );
    const requestKey =
        canPrice && distributionKey !== null
            ? stableJson({ budget, distributionKey })
            : null;

    const buildRequest = useCallback(
        (runId: number) =>
            out === null || budget === null
                ? null
                : bankrollDistributionBatchRequest(out, budget, seed, runId),
        [budget, out, seed],
    );
    const worker = useToolsRequest(requestKey, buildRequest);

    const batch =
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.Batch
            ? worker.state.result.result
            : null;

    const pricing =
        out === null || budget === null
            ? null
            : bankrollBudgetPricing(out, budget, batch);

    const availableCents = bankrollSummaryQuery.data?.availableCents ?? null;
    const isAvailablePending =
        session.isPending || (hasSession && bankrollSummaryQuery.isPending);
    const isBasePending = isAwaitingToolsResult(attemptsState);
    const isBatchPending =
        requestKey !== null && isAwaitingToolsResult(worker.state);

    const thresholdHint = t('lossThresholdHint', {
        owner: rulebookOwnerOf(rulebookSource),
    });
    const isWithoutEdge =
        summary?.status === BankrollSetupStatus.NoPositiveEdge;

    return (
        <BankrollSection
            description={payoutBasis}
            headingId="bankroll-setup-heading"
            info={t('info')}
            isComputing={isBasePending || isBatchPending}
            title={t('title')}
        >
            <FieldRow columns={4} isPairedOnPhone>
                <BankrollField fields={fields} id={BankrollNumberId.Bankroll}>
                    {isAvailablePending ? (
                        <div>
                            <Button
                                disabled
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                <PendingSentence
                                    write={(amount) =>
                                        t('useAvailable', { amount })
                                    }
                                />
                            </Button>
                        </div>
                    ) : availableCents === null || availableCents <= 0 ? (
                        <FieldDescription>{t('bankrollHint')}</FieldDescription>
                    ) : (
                        <div>
                            <Button
                                onClick={() =>
                                    change(
                                        BankrollNumberId.Bankroll,
                                        String(
                                            availableCents / CENTS_PER_DOLLAR,
                                        ),
                                    )
                                }
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                {t('useAvailable', {
                                    amount: format.wholeOrCentsCurrency(
                                        availableCents / CENTS_PER_DOLLAR,
                                    ),
                                })}
                            </Button>
                        </div>
                    )}
                </BankrollField>
                <BankrollField
                    fields={fields}
                    id={BankrollNumberId.LossThreshold}
                >
                    <FieldDescription>
                        {isRulebookLoading(rulebookSource) ? (
                            <SampledText>{thresholdHint}</SampledText>
                        ) : (
                            thresholdHint
                        )}
                    </FieldDescription>
                </BankrollField>
                <BankrollField
                    fields={fields}
                    id={BankrollNumberId.HorizonDays}
                >
                    <FieldDescription>{t('horizonHint')}</FieldDescription>
                </BankrollField>
                <BankrollField fields={fields} id={BankrollNumberId.Reinvest}>
                    <FieldDescription>{t('reinvestHint')}</FieldDescription>
                </BankrollField>
            </FieldRow>
            <FoldedFields
                isInitiallyOpen={MORE_FIELDS.some((id) => texts[id] !== '')}
                label={t('moreFields')}
            >
                <FieldRow columns={4} isPairedOnPhone>
                    {MORE_FIELDS.map((id) => (
                        <BankrollField fields={fields} id={id} key={id} />
                    ))}
                </FieldRow>
            </FoldedFields>
            {calculatorState.maxAttempts > 1 ? (
                <StatusRow
                    title={t('maxAttempts', {
                        attempts: String(calculatorState.maxAttempts),
                    })}
                    tone={StatusTone.Neutral}
                />
            ) : null}
            {isBasePending && (
                <>
                    <StatStrip
                        isLoading
                        items={attemptItems(toolText, toolsText, null)}
                        label={t('perAttempt')}
                    />
                    <StatusRow
                        detail={
                            <SampledText>
                                {t('noPositiveEdgeDetail')}
                            </SampledText>
                        }
                        title={<SampledText>{t('noPositiveEdge')}</SampledText>}
                        tone={StatusTone.Neutral}
                    />
                </>
            )}
            {summary !== null && (
                <StatStrip
                    items={[
                        ...attemptItems(toolText, toolsText, summary),
                        ...(isWithoutEdge && pricing !== null
                            ? [affordableItem(toolText, toolsText, pricing)]
                            : []),
                    ]}
                    label={t('perAttempt')}
                />
            )}
            {isWithoutEdge ? (
                <StatusRow
                    detail={t('noPositiveEdgeDetail')}
                    title={t('noPositiveEdge')}
                    tone={StatusTone.Warn}
                />
            ) : pricing === null ? (
                isBasePending || out === null ? null : (
                    <BankrollEmptyResult
                        isRefused={hasRefused([BankrollNumberId.Bankroll])}
                        text={t('empty')}
                    />
                )
            ) : (
                <StatStrip
                    items={budgetItems(
                        toolText,
                        toolsText,
                        engineText,
                        pricing,
                        isBatchPending,
                    )}
                    label={t('yourBudget')}
                />
            )}
            {budgetCheck?.kind === BankrollBudgetCheckKind.Short ? (
                <StatusRow
                    title={bankrollBudgetShortText(toolText, budgetCheck)}
                    tone={StatusTone.Fail}
                />
            ) : null}
            <BankrollRunFailure state={attemptsState} />
            <BankrollRunFailure state={worker.state} />
            {isBasePending && (session.isPending || hasSession) && (
                <PendingRealizedRisk samples={rulebook.samples} />
            )}
            {out === null || userId === undefined ? null : (
                <RealizedRiskSection
                    budget={budget}
                    costPerAttempt={out.costPerAttempt}
                    lossThreshold={lossThreshold}
                    samples={rulebook.samples}
                    userId={userId}
                />
            )}
        </BankrollSection>
    );
}

function affordableItem(
    { format, t }: ToolPagesText,
    toolsText: ToolsText,
    pricing: BankrollBudgetPricing,
): StatStripItem {
    return {
        id: 'attempts-affordable',
        label: t('bankroll.setup.attemptsAffordable'),
        value:
            pricing.attempts === null ? (
                <MissingValue
                    reason={toolsText.t('missingReason.budgetAttempt')}
                />
            ) : (
                format.count(pricing.attempts)
            ),
    };
}

function attemptItems(
    { format, t }: ToolPagesText,
    toolsText: ToolsText,
    summary: BankrollSetupSummary | null,
): readonly StatStripItem[] {
    return [
        {
            id: 'attempt-cost',
            label: t('bankroll.setup.attemptCost'),
            value: readyValue(summary, ({ attemptCost }) =>
                format.currency(attemptCost),
            ),
        },
        {
            id: 'attempt-pays',
            label: t('bankroll.setup.attemptPays'),
            value: readyValue(summary, ({ attemptPaysProbability, trials }) =>
                format.simulatedShare(attemptPaysProbability.value, trials),
            ),
        },
        ...(summary?.status === BankrollSetupStatus.Priced
            ? [
                  {
                      id: 'minimum-budget',
                      label: t('bankroll.setup.minimumBudget'),
                      value:
                          summary.minimumBudget.value === null ? (
                              <MissingValue
                                  reason={
                                      summary.minimumBudget.reason ===
                                      EconomicsReason.ThresholdNotSet
                                          ? t('bankroll.setup.thresholdNotSet')
                                          : toolsText.t(
                                                'missingReason.minimumBudget',
                                            )
                                  }
                              />
                          ) : (
                              t('bankroll.setup.budgetWithAttempts', {
                                  attempts: String(
                                      summary.minimumBudget.value.attempts,
                                  ),
                                  budget: format.currency(
                                      Math.ceil(
                                          summary.minimumBudget.value.budget,
                                      ),
                                  ),
                              })
                          ),
                  },
              ]
            : []),
    ];
}

function budgetItems(
    text: ToolPagesText,
    toolsText: ToolsText,
    engineText: EngineText,
    pricing: BankrollBudgetPricing,
    isBatchPending: boolean,
): readonly StatStripItem[] {
    const { format, t } = text;
    const affordable = affordableItem(text, toolsText, pricing);
    if (pricing.attempts === 0) return [affordable];
    return [
        affordable,
        {
            id: 'batch-net-negative',
            isLoading: isBatchPending,
            label: t('bankroll.setup.batchNetNegative', {
                attempts: format.count(pricing.attempts ?? 0),
            }),
            value:
                pricing.batchNetNegativeProbability === null ? (
                    <MissingValue
                        reason={
                            pricing.batchNetNegativeReason === null
                                ? toolsText.t('missingReason.budgetAttempt')
                                : economicsReasonText(
                                      engineText,
                                      pricing.batchNetNegativeReason,
                                  )
                        }
                    />
                ) : (
                    format.simulatedShare(
                        pricing.batchNetNegativeProbability,
                        LOSS_RISK_DRAWS,
                    )
                ),
        },
        {
            id: 'no-payout',
            info: t('bankroll.setup.ignoresPayoutSize'),
            label: t('bankroll.setup.noPayout', {
                attempts: String(pricing.attempts ?? 0),
            }),
            value:
                pricing.noPayoutProbability === null ? (
                    <MissingValue
                        reason={toolsText.t('missingReason.budgetAttempt')}
                    />
                ) : (
                    format.simulatedShare(
                        pricing.noPayoutProbability,
                        pricing.noPayoutTrials,
                    )
                ),
        },
    ];
}

function PendingRealizedRisk({
    samples,
}: Pick<RealizedRiskSectionProperties, 'samples'>) {
    const { t } = useText('propToolPages.bankroll.setupRealized');
    const minimum = samples.minEvalAttempts ?? SAMPLE_COUNT;
    return (
        <div className="flex flex-col gap-3">
            <PanelSubheading>{t('heading')}</PanelSubheading>
            <StatusRow
                title={
                    <SampledText>
                        {t('tooFew', {
                            count: minimum,
                            minimum: String(minimum),
                        })}
                    </SampledText>
                }
                tone={StatusTone.Neutral}
            />
        </div>
    );
}

function RealizedFigures({
    children,
    costPerAttempt,
    risk,
}: {
    readonly children?: ReactNode;
    readonly costPerAttempt: number;
    readonly risk: RealizedLossRisk;
}) {
    const text = useText('propToolPages');
    const toolsText = useText('propTools');
    const { t } = text;
    return (
        <div className="flex flex-col gap-3">
            <PanelSubheading>
                {t('bankroll.setupRealized.heading')}
            </PanelSubheading>
            {children}
            <StatStrip
                items={realizedItems(text, toolsText, risk, costPerAttempt)}
                label={t('bankroll.setupRealized.label')}
            />
        </div>
    );
}

function realizedItems(
    text: ToolPagesText,
    toolsText: ToolsText,
    risk: RealizedLossRisk,
    costPerAttempt: number,
): readonly StatStripItem[] {
    const { format, t } = text;
    const isBatchPriced = (risk.attempts ?? 0) >= 1;
    return [
        {
            caption:
                risk.attemptPaysRate === null
                    ? undefined
                    : t('bankroll.setupRealized.sampleSize', {
                          count: String(risk.attemptPaysRate.n),
                      }),
            id: 'realized-attempt-pays',
            label: t('bankroll.setupRealized.attemptPays'),
            value:
                risk.attemptPaysRate === null ? (
                    <MissingValue
                        reason={toolsText.t('missingReason.attemptCost')}
                    />
                ) : (
                    format.percent(risk.attemptPaysRate.value)
                ),
        },
        ...(isBatchPriced
            ? [
                  {
                      id: 'realized-batch-net-negative',
                      label: t('bankroll.setupRealized.batchNetNegative', {
                          attempts: format.count(risk.attempts ?? 0),
                      }),
                      value:
                          risk.batchLossProbability === null ? (
                              <MissingValue
                                  reason={toolsText.t(
                                      'missingReason.budgetAttempt',
                                  )}
                              />
                          ) : (
                              format.simulatedShare(
                                  risk.batchLossProbability.value,
                                  independentBatches(
                                      risk.sampleCount,
                                      risk.attempts ?? 1,
                                  ),
                              )
                          ),
                  },
                  {
                      id: 'realized-no-payout',
                      info: t('bankroll.setup.ignoresPayoutSize'),
                      label: t('bankroll.setupRealized.noPayout', {
                          attempts: String(risk.attempts ?? 0),
                      }),
                      value:
                          risk.noPayoutProbability === null ? (
                              <MissingValue
                                  reason={toolsText.t(
                                      'missingReason.budgetAttempt',
                                  )}
                              />
                          ) : (
                              format.simulatedShare(
                                  risk.noPayoutProbability,
                                  independentBatches(
                                      risk.sampleCount,
                                      risk.attempts ?? 1,
                                  ),
                              )
                          ),
                  },
              ]
            : []),
        {
            id: 'realized-minimum-budget',
            label: t('bankroll.setupRealized.minimumBudget'),
            value: (
                <ValueOrMissing
                    reason={toolsText.t('missingReason.minimumBudget')}
                    value={realizedMinimumBudgetText(
                        text,
                        risk.minimumBudget,
                        costPerAttempt,
                    )}
                />
            ),
        },
    ];
}

function realizedMinimumBudgetText(
    { format, t }: ToolPagesText,
    minimumBudget: Quantity<Dollars>,
    costPerAttempt: number,
): null | string {
    if (minimumBudget.value !== null) {
        return t('bankroll.setup.budgetWithAttempts', {
            attempts: String(Math.round(minimumBudget.value / costPerAttempt)),
            budget: format.currency(Math.ceil(minimumBudget.value)),
        });
    }
    return minimumBudget.reason === EconomicsReason.ThresholdNotSet
        ? t('bankroll.setup.thresholdNotSet')
        : null;
}

function RealizedRiskOutcome({
    costPerAttempt,
    realized,
    samples,
}: Pick<RealizedRiskSectionProperties, 'costPerAttempt' | 'samples'> & {
    readonly realized: RealizedBankrollRiskState;
}) {
    const { t } = useText('propToolPages');
    const accountsText = useText('propAccounts');

    switch (realized.status) {
        case RealizedBankrollRiskStatus.Failed: {
            return (
                <QueryErrorNotice
                    canRetry
                    message={t('bankroll.setupRealized.failure')}
                />
            );
        }
        case RealizedBankrollRiskStatus.Loading: {
            return <PendingRealizedRisk samples={samples} />;
        }
        case RealizedBankrollRiskStatus.Ready: {
            const { risk } = realized;
            if (risk.sampleCount === 0) {
                return (
                    <div className="flex flex-col gap-3">
                        <PanelSubheading>
                            {t('bankroll.setupRealized.heading')}
                        </PanelSubheading>
                        <EmptyState
                            description={t('bankroll.setupRealized.emptyLead')}
                            size={EmptyStateSize.Compact}
                            title={t('bankroll.setupRealized.emptyTitle')}
                        />
                    </div>
                );
            }
            if (risk.sampleNote !== null) {
                return (
                    <div className="flex flex-col gap-3">
                        <PanelSubheading>
                            {t('bankroll.setupRealized.heading')}
                        </PanelSubheading>
                        <StatusRow
                            title={
                                risk.sampleNote.kind ===
                                    RealizedSampleKind.TooFew &&
                                samples.minEvalAttempts !== null
                                    ? t('bankroll.setupRealized.tooFew', {
                                          count: risk.sampleCount,
                                          minimum: String(
                                              samples.minEvalAttempts,
                                          ),
                                      })
                                    : t('bankroll.setupRealized.sampleNote', {
                                          note: accountsPartText(
                                              accountsText,
                                              risk.sampleNote.message,
                                          ),
                                      })
                            }
                            tone={
                                risk.sampleNote.kind ===
                                RealizedSampleKind.AllLost
                                    ? StatusTone.Warn
                                    : StatusTone.Neutral
                            }
                        />
                    </div>
                );
            }
            return (
                <RealizedFigures costPerAttempt={costPerAttempt} risk={risk}>
                    <p className="text-xs text-muted-foreground">
                        {t('bankroll.setupRealized.source', {
                            count: String(risk.sampleCount),
                        })}
                    </p>
                    {risk.reason === EconomicsReason.NoPositiveEdge ? (
                        <StatusRow
                            title={t('bankroll.setupRealized.noPositiveEdge')}
                            tone={StatusTone.Warn}
                        />
                    ) : null}
                </RealizedFigures>
            );
        }
    }
}

function RealizedRiskSection({
    budget,
    costPerAttempt,
    lossThreshold,
    samples,
    userId,
}: RealizedRiskSectionProperties) {
    const realized = useRealizedBankrollRisk({
        budget,
        costPerAttempt,
        lossThreshold,
        samples,
        userId,
    });

    return (
        <>
            <StaleDataNotice
                queries={realized.queries}
                subject="realized figures"
            />
            <RealizedRiskOutcome
                costPerAttempt={costPerAttempt}
                realized={realized}
                samples={samples}
            />
        </>
    );
}
