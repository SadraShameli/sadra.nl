'use client';

import { isAwaitingToolsResult } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/BankrollRunStatus';
import { useToolsRequest } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useToolsRequest';
import {
    SAMPLE_AMOUNT,
    SAMPLE_ERROR,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pendingSamples';
import { SIM_DEBOUNCE_MS } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { useDebouncedValue } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { InfoNote } from '~/components/InfoNote';
import { PanelSubheading } from '~/components/PanelSubheading';
import { SampledText } from '~/components/SampledText';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { useErrorText, useText } from '~/lib/i18n/useText';
import {
    assumptionText,
    liveTransferAssumptionLines,
} from '~/lib/prop-calculator/advisor';
import {
    VALUE_CHAIN_STEP_ORDER,
    valueAssumptionText,
    ValueChainStepKind,
} from '~/lib/prop-calculator/advisor/value';
import { type UncertainValue } from '~/lib/prop-calculator/stats';
import { stableJson } from '~/lib/stableJson';

import {
    signedCurrencyText,
    toolsWorkerCancelledText,
    toolsWorkerFailureReason,
    uncertainCurrencyText,
    type ValueCardsInput,
    ValueCardsInputKind,
    valueChainCardFailures,
    valueChainCardSteps,
    valueChainToolsRequest,
} from './valueCardsModel';
import { stepAssumptionsHeading } from './valueChainStepLabels';

const SAMPLE_VALUE: UncertainValue = {
    standardError: SAMPLE_ERROR,
    value: SAMPLE_AMOUNT,
};

export function ValueChainCard({
    cards,
    fundedHorizonDays,
    isInstantFunded = false,
}: {
    cards: ValueCardsInput;
    fundedHorizonDays: number;
    isInstantFunded?: boolean;
}) {
    const writeError = useErrorText();
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const { format, t } = toolText;
    const settledInput = useDebouncedValue(cards, SIM_DEBOUNCE_MS);
    const settledCards =
        settledInput.kind === ValueCardsInputKind.Ready
            ? settledInput.cards
            : null;
    const worker = useToolsRequest(
        settledCards === null ? null : stableJson(settledCards),
        (runId) =>
            settledCards === null
                ? null
                : valueChainToolsRequest(settledCards, runId),
    );

    const refusal =
        cards.kind === ValueCardsInputKind.Refused ? cards.reason : null;
    const result =
        refusal === null &&
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.ValueChain
            ? worker.state.result.result
            : null;
    const cardSteps = result === null ? [] : valueChainCardSteps(result);
    const stepFailures =
        result === null ? [] : valueChainCardFailures(engineText, result);
    const failureReason = refusal ?? toolsWorkerFailureReason(worker.state);
    const cancelledText =
        refusal === null
            ? toolsWorkerCancelledText(toolText, worker.state)
            : null;
    const isComputing = refusal === null && isAwaitingToolsResult(worker.state);
    const stepCaption = (
        gapFromPrevious: null | UncertainValue,
        creditInclusive: UncertainValue,
    ) =>
        [
            gapFromPrevious === null
                ? null
                : t('valueChain.gap', {
                      gap: signedCurrencyText(format, gapFromPrevious.value),
                  }),
            t('valueChain.credit', {
                value: uncertainCurrencyText(format, creditInclusive),
            }),
        ]
            .filter((line) => line !== null)
            .join(' · ');

    return (
        <section aria-labelledby="value-chain-heading">
            <ToolPanel
                description={t('valueChain.window', {
                    days: format.exact(fundedHorizonDays),
                })}
                info={<ValueChainAssumptions cardSteps={cardSteps} />}
                isComputing={isComputing}
                title={t('valueChain.title')}
                titleAs="h3"
                titleId="value-chain-heading"
            >
                <div aria-live="polite" className="flex flex-col gap-4">
                    {failureReason === null ? null : (
                        <Alert variant="destructive">
                            <AlertDescription>
                                {writeError(failureReason)}
                            </AlertDescription>
                        </Alert>
                    )}
                    {cancelledText === null ? null : (
                        <InfoNote>{cancelledText}</InfoNote>
                    )}
                    {isComputing && result === null ? (
                        <StatStrip
                            isLoading
                            items={VALUE_CHAIN_STEP_ORDER.filter(
                                (kind) =>
                                    !isInstantFunded ||
                                    kind !== ValueChainStepKind.EvalStart,
                            ).map((kind, index) => ({
                                caption: null,
                                id: kind,
                                label: engineText.t(
                                    `advisor.value.step.${kind}`,
                                ),
                                pendingCaption: (
                                    <SampledText>
                                        {stepCaption(
                                            index === 0 ? null : SAMPLE_VALUE,
                                            SAMPLE_VALUE,
                                        )}
                                    </SampledText>
                                ),
                                value: null,
                            }))}
                        />
                    ) : null}
                    {stepFailures.map((failure) => (
                        <Alert key={failure.kind} variant="destructive">
                            <AlertDescription>
                                {writeError(failure.text)}
                            </AlertDescription>
                        </Alert>
                    ))}
                    {result === null ? null : (
                        <StatStrip
                            items={cardSteps.map((step) => ({
                                caption: stepCaption(
                                    step.gapFromPrevious,
                                    step.creditInclusive,
                                ),
                                id: step.kind,
                                label: engineText.t(
                                    `advisor.value.step.${step.kind}`,
                                ),
                                value: uncertainCurrencyText(
                                    format,
                                    step.creditFree,
                                ),
                            }))}
                        />
                    )}
                </div>
            </ToolPanel>
        </section>
    );
}

function ValueChainAssumptions({
    cardSteps,
}: {
    cardSteps: ReturnType<typeof valueChainCardSteps>;
}) {
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const { t } = toolText;
    const stepLabel = (kind: ValueChainStepKind) =>
        engineText.t(`advisor.value.step.${kind}`);
    return (
        <div className="flex flex-col gap-3">
            <p>{t('valueChain.lead')}</p>
            {cardSteps.map((step) =>
                step.liveTransfer === undefined ? null : (
                    <div className="flex flex-col gap-1" key={step.kind}>
                        <PanelSubheading as="h4">
                            {t('valueChain.hazard', {
                                step: stepLabel(step.kind),
                            })}
                        </PanelSubheading>
                        <ul
                            aria-label={t('valueChain.assumptionsLabel', {
                                step: stepLabel(step.kind),
                            })}
                            className="flex flex-col gap-1"
                        >
                            {liveTransferAssumptionLines(
                                engineText,
                                step.liveTransfer,
                            ).map((line, index) => (
                                <li key={String(index)}>{line}</li>
                            ))}
                        </ul>
                    </div>
                ),
            )}
            {cardSteps.map((step) =>
                step.cumulativePayoutTrigger === undefined ? null : (
                    <div className="flex flex-col gap-1" key={step.kind}>
                        <PanelSubheading as="h4">
                            {t('valueChain.trigger', {
                                step: stepLabel(step.kind),
                            })}
                        </PanelSubheading>
                        <ul
                            aria-label={t('valueChain.triggerLabel', {
                                step: stepLabel(step.kind),
                            })}
                            className="flex flex-col gap-1"
                        >
                            <li>
                                {assumptionText(
                                    engineText,
                                    step.cumulativePayoutTrigger,
                                )}
                            </li>
                        </ul>
                    </div>
                ),
            )}
            {cardSteps
                .filter((step) => step.assumptions.length > 0)
                .map((step) => (
                    <div className="flex flex-col gap-1" key={step.kind}>
                        <PanelSubheading as="h4">
                            {stepAssumptionsHeading(
                                toolText,
                                engineText,
                                step.kind,
                            )}
                        </PanelSubheading>
                        <ul
                            aria-label={stepAssumptionsHeading(
                                toolText,
                                engineText,
                                step.kind,
                            )}
                            className="list-disc pl-4"
                        >
                            {step.assumptions
                                .map((assumption) =>
                                    valueAssumptionText(engineText, assumption),
                                )
                                .map((assumption, index) => (
                                    <li key={String(index)}>{assumption}</li>
                                ))}
                        </ul>
                    </div>
                ))}
        </div>
    );
}
