'use client';

import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { isAwaitingToolsResult } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/BankrollRunStatus';
import { useToolsRequest } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useToolsRequest';
import {
    SAMPLE_AMOUNT,
    SAMPLE_COUNT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pendingSamples';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { SIM_DEBOUNCE_MS } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { useDebouncedValue } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { InfoNote } from '~/components/InfoNote';
import { SampledSentence, SampledText } from '~/components/SampledText';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { useErrorText, useText } from '~/lib/i18n/useText';
import {
    assumptionText,
    liveTransferAssumptionLines,
} from '~/lib/prop-calculator/advisor';
import { type FundedValueEstimateResult } from '~/lib/prop-calculator/advisor/value';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { stableJson } from '~/lib/stableJson';

import {
    dollarRangeText,
    fundedValueEstimateToolsRequest,
    fundedValueSampleSize,
    isInvalidSampleSizeField,
    parseFundedValueSampleSizeField,
    sampleRangeCaption,
    sampleRangeText,
    toolsWorkerCancelledText,
    toolsWorkerFailureReason,
    uncertainCountText,
    uncertainCurrencyText,
    type ValueCardsInput,
    ValueCardsInputKind,
} from './valueCardsModel';

const PENDING_SAMPLE_SIZE = 5;
const SAMPLE_SIZE_ERROR_ID = 'funded-value-sample-size-error';

export function FundedValueCard({
    cards,
    fundedHorizonDays,
    isRulebookLoading = false,
    rulebookSampleThreshold,
}: {
    cards: ValueCardsInput;
    fundedHorizonDays: number;
    isRulebookLoading?: boolean;
    rulebookSampleThreshold: null | number;
}) {
    const writeError = useErrorText();
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const t = useTranslations('propToolPages.fundedValue');
    const [sampleSizeText, setSampleSizeText] = useState('');
    const isSampleSizeInvalid = isInvalidSampleSizeField(sampleSizeText);
    const sampleSize = fundedValueSampleSize({
        entered: parseFundedValueSampleSizeField(sampleSizeText),
        rulebookThreshold: rulebookSampleThreshold,
    });

    const inputs = useMemo(() => ({ cards, sampleSize }), [cards, sampleSize]);
    const settled = useDebouncedValue(inputs, SIM_DEBOUNCE_MS);
    const settledCards =
        settled.cards.kind === ValueCardsInputKind.Ready
            ? settled.cards.cards
            : null;
    const worker = useToolsRequest(
        settledCards === null || isSampleSizeInvalid
            ? null
            : stableJson({
                  cards: settledCards,
                  sampleSize: settled.sampleSize,
              }),
        (runId) =>
            settledCards === null
                ? null
                : fundedValueEstimateToolsRequest(
                      settledCards,
                      settled.sampleSize,
                      runId,
                  ),
    );

    const pendingSampleSize =
        sampleSize ?? (isRulebookLoading ? PENDING_SAMPLE_SIZE : null);
    const isRefused = cards.kind === ValueCardsInputKind.Refused;
    const shouldShowWorkerOutput = !isRefused && !isSampleSizeInvalid;
    const result =
        shouldShowWorkerOutput &&
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.FundedValueEstimate
            ? worker.state.result.result
            : null;
    const failureReason = shouldShowWorkerOutput
        ? toolsWorkerFailureReason(worker.state)
        : null;
    const cancelledText = shouldShowWorkerOutput
        ? toolsWorkerCancelledText(toolText, worker.state)
        : null;
    const isComputing =
        shouldShowWorkerOutput && isAwaitingToolsResult(worker.state);

    return (
        <section aria-labelledby="funded-value-heading">
            <ToolPanel
                description={toolText.t('fundedValue.window', {
                    days: toolText.format.exact(fundedHorizonDays),
                })}
                info={
                    result === null ||
                    (result.liveTransfer === undefined &&
                        result.cumulativePayoutTrigger ===
                            undefined) ? undefined : (
                        <FundedValueAssumptions result={result} />
                    )
                }
                isComputing={isComputing}
                title={t('title')}
                titleAs="h3"
                titleId="funded-value-heading"
            >
                <div className="flex flex-col gap-1">
                    <Label htmlFor="funded-value-sample-size">
                        {t('sampleSize')}
                    </Label>
                    <Input
                        aria-describedby={
                            isSampleSizeInvalid
                                ? SAMPLE_SIZE_ERROR_ID
                                : undefined
                        }
                        aria-invalid={isSampleSizeInvalid}
                        className="max-w-40"
                        disabled={isRefused}
                        id="funded-value-sample-size"
                        inputMode="numeric"
                        onChange={(event) => {
                            setSampleSizeText(event.target.value);
                        }}
                        placeholder={
                            rulebookSampleThreshold === null
                                ? t('sampleSizePlaceholder')
                                : String(rulebookSampleThreshold)
                        }
                        type="number"
                        value={sampleSizeText}
                    />
                    {isRefused ? (
                        <p className="text-xs text-muted-foreground">
                            {t('refused')}
                        </p>
                    ) : null}
                    {isSampleSizeInvalid ? (
                        <FieldError
                            className="text-xs"
                            id={SAMPLE_SIZE_ERROR_ID}
                        >
                            {t('sampleSizeInvalid')}
                        </FieldError>
                    ) : null}
                </div>
                <div aria-live="polite" className="flex flex-col gap-3">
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
                    {result === null && !isComputing ? null : (
                        <StatStrip
                            isLoading={result === null}
                            items={fundedValueItems(
                                toolText,
                                toolsText,
                                engineText,
                                result,
                                result === null
                                    ? pendingSampleSize
                                    : settled.sampleSize,
                            )}
                        />
                    )}
                </div>
            </ToolPanel>
        </section>
    );
}

function FundedValueAssumptions({
    result,
}: {
    result: Pick<
        FundedValueEstimateResult,
        'cumulativePayoutTrigger' | 'liveTransfer'
    >;
}) {
    const engineText = useText('propEngine');
    const t = useTranslations('propToolPages.fundedValue');
    return (
        <div className="flex flex-col gap-2">
            {result.liveTransfer === undefined ? null : (
                <ul
                    aria-label={t('assumptionsLabel')}
                    className="flex flex-col gap-1"
                >
                    {liveTransferAssumptionLines(
                        engineText,
                        result.liveTransfer,
                    ).map((line, index) => (
                        <li key={String(index)}>{line}</li>
                    ))}
                </ul>
            )}
            {result.cumulativePayoutTrigger === undefined ? null : (
                <ul
                    aria-label={t('triggerLabel')}
                    className="flex flex-col gap-1"
                >
                    <li>
                        {assumptionText(
                            engineText,
                            result.cumulativePayoutTrigger,
                        )}
                    </li>
                </ul>
            )}
        </div>
    );
}

function fundedValueItems(
    toolText: ToolPagesText,
    toolsText: ToolsText,
    engineText: EngineText,
    result: FundedValueEstimateResult | null,
    sampleSize: null | number,
): StatStripItem[] {
    const { format, t } = toolText;
    const trialsCaption = {
        caption:
            result === null
                ? null
                : t('fundedValue.trials', {
                      count: format.count(result.trials),
                  }),
        pendingCaption: (
            <SampledSentence
                write={(sampled) =>
                    t('fundedValue.trials', {
                        count: sampled(format.count(2000)),
                    })
                }
            />
        ),
    };
    const pendingRangeCaption = (
        <SampledSentence
            write={(sampled) =>
                t('fundedValue.rangeCaption', {
                    caption: engineText.t('advisor.value.sampleRange'),
                    count: sampled(format.count(sampleSize ?? 0)),
                })
            }
        />
    );
    const sampleRange = (lower: string, upper: string) => (
        <SampledText>{t('fundedValue.range', { lower, upper })}</SampledText>
    );
    const hasSampleSize = sampleSize !== null;
    return [
        {
            ...trialsCaption,
            id: 'expected-payout',
            label: t('fundedValue.expectedPayout'),
            value:
                result === null
                    ? null
                    : uncertainCurrencyText(format, result.fundedValue),
        },
        ...(hasSampleSize
            ? [
                  {
                      caption:
                          result === null
                              ? null
                              : sampleRangeCaption(
                                    toolText,
                                    engineText,
                                    result.dollarSampleRange,
                                ),
                      id: 'dollar-range',
                      label: t('fundedValue.dollarRange'),
                      pendingCaption: pendingRangeCaption,
                      pendingValue: sampleRange(
                          format.currency(SAMPLE_COUNT),
                          format.currency(SAMPLE_AMOUNT),
                      ),
                      value:
                          result === null ? null : (
                              <ValueOrMissing
                                  reason={toolsText.t(
                                      'missingReason.sampleRange',
                                  )}
                                  value={dollarRangeText(
                                      toolText,
                                      result.dollarSampleRange,
                                  )}
                              />
                          ),
                  },
              ]
            : []),
        {
            ...trialsCaption,
            id: 'mean-payouts',
            label: t('fundedValue.meanPayouts'),
            value:
                result === null
                    ? null
                    : uncertainCountText(format, result.meanPayoutsPerAccount),
        },
        {
            id: 'zero-payouts',
            label: t('fundedValue.noPayouts'),
            value:
                result === null
                    ? null
                    : format.simulatedShare(
                          result.probabilityZeroPayouts.value,
                          result.trials,
                      ),
        },
        ...(hasSampleSize
            ? [
                  {
                      caption:
                          result === null
                              ? null
                              : sampleRangeCaption(
                                    toolText,
                                    engineText,
                                    result.sampleRange,
                                ),
                      id: 'payout-range',
                      label: t('fundedValue.payoutRange'),
                      pendingCaption: pendingRangeCaption,
                      pendingValue: sampleRange(
                          format.number(1, 2),
                          format.number(1, 2),
                      ),
                      value:
                          result === null ? null : (
                              <ValueOrMissing
                                  reason={toolsText.t(
                                      'missingReason.sampleRange',
                                  )}
                                  value={sampleRangeText(
                                      toolText,
                                      result.sampleRange,
                                  )}
                              />
                          ),
                  },
              ]
            : []),
    ];
}
