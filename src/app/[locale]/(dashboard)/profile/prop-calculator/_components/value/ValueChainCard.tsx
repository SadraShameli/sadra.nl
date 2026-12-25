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
import { Alert, AlertDescription } from '~/components/ui/alert';
import { useErrorText, useText } from '~/lib/i18n/useText';
import {
    VALUE_CHAIN_STEP_ORDER,
    ValueChainStepKind,
} from '~/lib/prop-calculator/advisor/value';
import { type UncertainValue } from '~/lib/prop-calculator/stats';
import { stableJson } from '~/lib/stableJson';

import { ValueBlock } from './ValueBlock';
import {
    signedCurrencyText,
    splitSharedLines,
    stepAssumptionLines,
    toolsWorkerCancelledText,
    toolsWorkerFailureReason,
    uncertainCurrencyText,
    type ValueCardsInput,
    ValueCardsInputKind,
    valueChainCardFailures,
    valueChainCardSteps,
    valueChainToolsRequest,
} from './valueCardsModel';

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

    const isShownStep = ({ kind }: { readonly kind: ValueChainStepKind }) =>
        !isInstantFunded || kind !== ValueChainStepKind.EvalStart;

    return (
        <ValueBlock
            description={t('valueChain.window', {
                days: format.exact(fundedHorizonDays),
            })}
            id="value-chain"
            info={<ValueChainAssumptions cardSteps={cardSteps} />}
            isComputing={isComputing}
            title={t('valueChain.title')}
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
                        items={VALUE_CHAIN_STEP_ORDER.filter((kind) =>
                            isShownStep({ kind }),
                        ).map((kind, index) => ({
                            caption: null,
                            id: kind,
                            label: engineText.t(`advisor.value.step.${kind}`),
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
                {stepFailures.filter(isShownStep).map((failure) => (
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
        </ValueBlock>
    );
}

function AssumptionList({
    heading,
    lines,
}: {
    readonly heading: string;
    readonly lines: readonly string[];
}) {
    if (lines.length === 0) return null;
    return (
        <div className="flex flex-col gap-1">
            <PanelSubheading as="h4">{heading}</PanelSubheading>
            <ul aria-label={heading} className="list-disc pl-4">
                {lines.map((line) => (
                    <li key={line}>{line}</li>
                ))}
            </ul>
        </div>
    );
}

function ValueChainAssumptions({
    cardSteps,
}: {
    cardSteps: ReturnType<typeof valueChainCardSteps>;
}) {
    const engineText = useText('propEngine');
    const { t } = useText('propToolPages');
    const { shared, steps } = splitSharedLines(
        cardSteps.map((step) => ({
            kind: step.kind,
            lines: stepAssumptionLines(engineText, step),
        })),
    );
    return (
        <div className="flex flex-col gap-3">
            <p>{t('valueChain.lead')}</p>
            <AssumptionList heading={t('valueChain.shared')} lines={shared} />
            {steps.map(({ kind, lines }) => (
                <AssumptionList
                    heading={engineText.t(`advisor.value.step.${kind}`)}
                    key={kind}
                    lines={lines}
                />
            ))}
        </div>
    );
}
