'use client';

import { useQuery } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import { type ReactNode, useCallback, useMemo } from 'react';

import {
    useBaseResult,
    useCalculatorInputs,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { LabelWithInfo } from '~/components/LabelWithInfo';
import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Field } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { useSession } from '~/lib/auth/client';
import { useText } from '~/lib/i18n/useText';
import {
    type RealizedLossRisk,
    RealizedSampleKind,
} from '~/lib/prop-accounts/bankroll';
import { accountsPartText } from '~/lib/prop-accounts/core';
import {
    type Dollars,
    fraction,
    type Fraction0to1,
} from '~/lib/prop-calculator';
import { type SampleThresholds } from '~/lib/prop-calculator/advisor';
import {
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
import {
    type BankrollUrlState,
    parseBankrollDollarsField,
    parseBankrollLossThresholdField,
} from './bankrollUrlState';
import { useBankrollVariant } from './useBankrollVariant';
import {
    type RealizedBankrollRiskState,
    RealizedBankrollRiskStatus,
    useRealizedBankrollRisk,
} from './useRealizedBankrollRisk';
import { useToolsRequest } from './useToolsRequest';

const UNKNOWN_ATTEMPTS = 'N';

interface RealizedRiskSectionProperties {
    budget: Dollars | null;
    costPerAttempt: number;
    lossThreshold: Fraction0to1 | null;
    samples: SampleThresholds;
    userId: string;
}

interface SetupCardProperties {
    onChange: (patch: Partial<BankrollUrlState>) => void;
    state: BankrollUrlState;
}

export function SetupCard({ onChange, state }: SetupCardProperties) {
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const { format, t } = useText('propToolPages.bankroll.setup');
    const api = useTRPC();
    const { rulebook } = useBankrollVariant();
    const baseResult = useBaseResult();
    const { state: calculatorState } = useCalculatorInputs();
    const session = useSession();
    const userId = session.data?.user.id;
    const hasSession = userId !== undefined;
    const bankrollSummaryQuery = useQuery(
        api.propAccounts.bankroll.summary.queryOptions(undefined, {
            enabled: hasSession,
        }),
    );

    const out = baseResult.result;
    const rulebookThreshold = rulebook.bankroll.lossRiskThreshold;
    const lossThreshold =
        state.lossThreshold ??
        (rulebookThreshold === null ? null : fraction(rulebookThreshold));
    const summary = useMemo(
        () => (out === null ? null : bankrollSetupSummary(out, lossThreshold)),
        [lossThreshold, out],
    );

    const budget = state.budget;
    const budgetCheck =
        summary?.status === BankrollSetupStatus.Priced
            ? bankrollBudgetCheck(budget, summary.minimumBudget)
            : null;
    const canPrice =
        out !== null &&
        !baseResult.isPending &&
        budget !== null &&
        summary?.status === BankrollSetupStatus.Priced;
    const seed = calculatorState.seed;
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
    const isBasePending = out === null && baseResult.error === null;
    const isBatchPending =
        baseResult.isPending ||
        (requestKey !== null && isAwaitingToolsResult(worker.state));

    return (
        <BankrollSection
            headingId="bankroll-setup-heading"
            info={t('info')}
            inputs={
                <>
                    <Field>
                        <LabelWithInfo
                            htmlFor="bankroll-budget"
                            info={t('budgetInfo')}
                            label={t('budget')}
                        />
                        <Input
                            id="bankroll-budget"
                            inputMode="decimal"
                            onChange={(event) => {
                                onChange({
                                    budget: parseBankrollDollarsField(
                                        event.target.value,
                                    ),
                                });
                            }}
                            placeholder={t('budgetPlaceholder')}
                            type="number"
                            value={
                                state.budget === null
                                    ? ''
                                    : String(state.budget)
                            }
                        />
                        {isAvailablePending && (
                            <Button
                                className="w-fit px-0"
                                disabled
                                size="sm"
                                type="button"
                                variant="link"
                            >
                                <PendingSentence
                                    write={(amount) =>
                                        t('useAvailable', { amount })
                                    }
                                />
                            </Button>
                        )}
                        {availableCents === null ||
                        availableCents <= 0 ? null : (
                            <Button
                                className="w-fit px-0"
                                onClick={() =>
                                    onChange({
                                        budget: parseBankrollDollarsField(
                                            String(availableCents / 100),
                                        ),
                                    })
                                }
                                size="sm"
                                type="button"
                                variant="link"
                            >
                                {t('useAvailable', {
                                    amount: format.wholeOrCentsCurrency(
                                        availableCents / 100,
                                    ),
                                })}
                            </Button>
                        )}
                    </Field>
                    <BankrollField
                        id="bankroll-loss-threshold"
                        info={t('lossThresholdInfo')}
                        initial={state.lossThreshold}
                        label={t('lossThreshold')}
                        onChange={(raw) =>
                            onChange({
                                lossThreshold:
                                    parseBankrollLossThresholdField(raw),
                            })
                        }
                        placeholder={t('lossThresholdPlaceholder')}
                    />
                </>
            }
            isComputing={isBasePending || isBatchPending}
            results={
                <>
                    {calculatorState.maxAttempts > 1 ? (
                        <StatusRow
                            title={t('maxAttempts', {
                                attempts: String(calculatorState.maxAttempts),
                            })}
                            tone={StatusTone.Warn}
                        />
                    ) : null}
                    {summary === null ? (
                        isBasePending ? (
                            <StatStrip
                                isLoading
                                items={attemptItems(toolText, toolsText, null)}
                            />
                        ) : null
                    ) : summary.status ===
                      BankrollSetupStatus.NoPositiveEdge ? (
                        <StatusRow
                            title={t('noPositiveEdge')}
                            tone={StatusTone.Warn}
                        />
                    ) : (
                        <>
                            <StatStrip
                                items={attemptItems(
                                    toolText,
                                    toolsText,
                                    summary,
                                )}
                                label={t('perAttempt')}
                            />
                            {pricing === null ? (
                                <BankrollEmptyResult text={t('empty')} />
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
                        </>
                    )}
                    {budgetCheck?.kind === BankrollBudgetCheckKind.Short ? (
                        <StatusRow
                            title={bankrollBudgetShortText(
                                toolText,
                                budgetCheck,
                            )}
                            tone={StatusTone.Fail}
                        />
                    ) : null}
                    <BankrollRunFailure state={worker.state} />
                    {isBasePending && (session.isPending || hasSession) && (
                        <RealizedFigures costPerAttempt={0} risk={null} />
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
                </>
            }
            title={t('title')}
        />
    );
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
            value: readyValue(summary, (ready) =>
                format.wholeOrCentsCurrency(ready.attemptCost),
            ),
        },
        {
            id: 'attempt-pays',
            label: t('bankroll.setup.attemptPays'),
            value: readyValue(summary, (ready) =>
                format.simulatedShare(
                    ready.attemptPaysProbability.value,
                    ready.trials,
                ),
            ),
        },
        {
            id: 'minimum-budget',
            label: t('bankroll.setup.minimumBudget'),
            value: readyValue(summary, (ready) =>
                ready.minimumBudget.value === null ? (
                    ready.minimumBudget.reason ===
                    EconomicsReason.ThresholdNotSet ? (
                        t('bankroll.setup.thresholdNotSet')
                    ) : (
                        <MissingValue
                            reason={toolsText.t('missingReason.minimumBudget')}
                        />
                    )
                ) : (
                    t('bankroll.setup.budgetWithAttempts', {
                        attempts: String(ready.minimumBudget.value.attempts),
                        budget: format.wholeOrCentsCurrency(
                            ready.minimumBudget.value.budget,
                        ),
                    })
                ),
            ),
        },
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
    return [
        {
            id: 'attempts-affordable',
            label: t('bankroll.setup.attemptsAffordable'),
            value:
                pricing.attempts === null ? (
                    <MissingValue
                        reason={toolsText.t('missingReason.budgetAttempt')}
                    />
                ) : (
                    String(pricing.attempts)
                ),
        },
        {
            caption: t('bankroll.setup.headline'),
            id: 'batch-net-negative',
            isLoading: isBatchPending,
            label: t('bankroll.setup.batchNetNegative'),
            value:
                pricing.batchNetNegativeProbability === null ? (
                    pricing.batchNetNegativeReason === null ? (
                        <MissingValue
                            reason={toolsText.t('missingReason.budgetAttempt')}
                        />
                    ) : (
                        economicsReasonText(
                            engineText,
                            pricing.batchNetNegativeReason,
                        )
                    )
                ) : (
                    format.simulatedShare(
                        pricing.batchNetNegativeProbability,
                        LOSS_RISK_DRAWS,
                    )
                ),
        },
        {
            caption: t('bankroll.setup.ignoresPayoutSize'),
            id: 'no-payout',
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
                        3,
                    )
                ),
        },
    ];
}

function RealizedFigures({
    children,
    costPerAttempt,
    risk,
}: {
    readonly children?: ReactNode;
    readonly costPerAttempt: number;
    readonly risk: null | RealizedLossRisk;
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
                isLoading={risk === null}
                items={realizedItems(text, toolsText, risk, costPerAttempt)}
                label={t('bankroll.setupRealized.label')}
            />
        </div>
    );
}

function realizedItems(
    text: ToolPagesText,
    toolsText: ToolsText,
    risk: null | RealizedLossRisk,
    costPerAttempt: number,
): readonly StatStripItem[] {
    const { format, t } = text;
    const isBatchPriced = risk === null || (risk.attempts ?? 0) >= 1;
    return [
        {
            caption: readyValue(risk, (ready) =>
                ready.attemptPaysRate === null
                    ? undefined
                    : t('bankroll.setupRealized.sampleSize', {
                          count: String(ready.attemptPaysRate.n),
                      }),
            ),
            id: 'realized-attempt-pays',
            label: t('bankroll.setupRealized.attemptPays'),
            value: readyValue(risk, (ready) =>
                ready.attemptPaysRate === null ? (
                    <MissingValue
                        reason={toolsText.t('missingReason.attemptCost')}
                    />
                ) : (
                    format.percent(ready.attemptPaysRate.value)
                ),
            ),
        },
        ...(isBatchPriced
            ? [
                  {
                      id: 'realized-batch-net-negative',
                      label: t('bankroll.setupRealized.batchNetNegative'),
                      value: readyValue(risk, (ready) =>
                          ready.batchLossProbability === null ? (
                              <MissingValue
                                  reason={toolsText.t(
                                      'missingReason.budgetAttempt',
                                  )}
                              />
                          ) : (
                              format.simulatedShare(
                                  ready.batchLossProbability.value,
                                  independentBatches(
                                      ready.sampleCount,
                                      ready.attempts ?? 1,
                                  ),
                              )
                          ),
                      ),
                  },
                  {
                      caption: t('bankroll.setup.ignoresPayoutSize'),
                      id: 'realized-no-payout',
                      label: t('bankroll.setupRealized.noPayout', {
                          attempts:
                              risk === null
                                  ? UNKNOWN_ATTEMPTS
                                  : String(risk.attempts ?? 0),
                      }),
                      value: readyValue(risk, (ready) =>
                          ready.noPayoutProbability === null ? (
                              <MissingValue
                                  reason={toolsText.t(
                                      'missingReason.budgetAttempt',
                                  )}
                              />
                          ) : (
                              format.simulatedShare(
                                  ready.noPayoutProbability,
                                  independentBatches(
                                      ready.sampleCount,
                                      ready.attempts ?? 1,
                                  ),
                                  3,
                              )
                          ),
                      ),
                  },
              ]
            : []),
        {
            id: 'realized-minimum-budget',
            label: t('bankroll.setupRealized.minimumBudget'),
            value: readyValue(risk, (ready) => (
                <ValueOrMissing
                    reason={toolsText.t('missingReason.minimumBudget')}
                    value={realizedMinimumBudgetText(
                        text,
                        ready.minimumBudget,
                        costPerAttempt,
                    )}
                />
            )),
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
            budget: format.wholeOrCentsCurrency(minimumBudget.value),
        });
    }
    return minimumBudget.reason === EconomicsReason.ThresholdNotSet
        ? t('bankroll.setup.thresholdNotSet')
        : null;
}

function RealizedRiskOutcome({
    costPerAttempt,
    realized,
}: Pick<RealizedRiskSectionProperties, 'costPerAttempt'> & {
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
            return (
                <RealizedFigures costPerAttempt={costPerAttempt} risk={null} />
            );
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
                            icon={BookOpen}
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
                            title={t('bankroll.setupRealized.sampleNote', {
                                note: accountsPartText(
                                    accountsText,
                                    risk.sampleNote.message,
                                ),
                            })}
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
            />
        </>
    );
}
