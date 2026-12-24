'use client';

import { useCallback, useState } from 'react';

import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import {
    type BatchToolsSummary,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { MissingValue } from '~/components/MissingValue';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { useText } from '~/lib/i18n/useText';
import {
    economicsReasonText,
    LOSS_RISK_DRAWS,
} from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { stableJson } from '~/lib/stableJson';

import { BankrollField, BankrollFieldKind } from './BankrollField';
import { bankrollExplicitBatchRequest } from './bankrollModel';
import {
    BankrollRunStatus,
    isAwaitingRequestedResult,
} from './BankrollRunStatus';
import { BankrollSection } from './BankrollSection';
import { readyValue } from './bankrollStatItems';
import { parseBankrollPositiveIntField } from './bankrollUrlState';
import { useBankrollVariant } from './useBankrollVariant';
import { useToolsRequest } from './useToolsRequest';

export function BatchCard() {
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const { t } = useText('propToolPages.bankroll.batch');
    const { variant } = useBankrollVariant();

    const [attempts, setAttempts] = useState<null | number>(null);

    const requestKey =
        attempts === null ? null : stableJson({ attempts, variant });

    const buildRequest = useCallback(
        (runId: number) =>
            attempts === null
                ? null
                : bankrollExplicitBatchRequest(variant, attempts, runId),
        [attempts, variant],
    );
    const worker = useToolsRequest(requestKey, buildRequest);

    const result =
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.Batch
            ? worker.state.result.result
            : null;

    return (
        <BankrollSection
            headingId="bankroll-batch-heading"
            info={t('info')}
            inputs={
                <BankrollField
                    id="bankroll-batch-attempts"
                    info={t('attemptsInfo')}
                    kind={BankrollFieldKind.Integer}
                    label={t('attempts')}
                    onChange={(raw) =>
                        setAttempts(parseBankrollPositiveIntField(raw))
                    }
                    placeholder={t('attemptsPlaceholder')}
                />
            }
            isComputing={isAwaitingRequestedResult(
                attempts !== null,
                worker.state,
            )}
            results={
                result === null ? (
                    <BankrollRunStatus
                        emptyText={t('empty')}
                        isRequested={attempts !== null}
                        skeleton={
                            <StatStrip
                                isLoading
                                items={batchItems(
                                    toolText,
                                    toolsText,
                                    engineText,
                                    null,
                                )}
                            />
                        }
                        state={worker.state}
                    />
                ) : (
                    <StatStrip
                        items={batchItems(
                            toolText,
                            toolsText,
                            engineText,
                            result,
                        )}
                    />
                )
            }
            title={t('title')}
        />
    );
}

function batchItems(
    { format, t }: ToolPagesText,
    toolsText: ToolsText,
    engineText: EngineText,
    result: BatchToolsSummary | null,
): readonly StatStripItem[] {
    return [
        {
            id: 'mean-net',
            label: t('bankroll.batch.meanNet'),
            value: readyValue(result, (ready) =>
                ready.meanNet === null ? (
                    <MissingValue
                        reason={toolsText.t('missingReason.batchInputs')}
                    />
                ) : (
                    format.wholeOrCentsCurrency(ready.meanNet)
                ),
            ),
        },
        {
            id: 'funded-value-ratio',
            label: t('bankroll.batch.fundedValueRatio'),
            value: readyValue(result, (ready) =>
                ready.fundedValueToAttemptCostRatio === null ? (
                    <MissingValue
                        reason={toolsText.t('missingReason.batchInputs')}
                    />
                ) : (
                    format.fixed(ready.fundedValueToAttemptCostRatio, 2)
                ),
            ),
        },
        {
            caption: t('bankroll.batch.compoundDistribution'),
            id: 'loss-probability',
            label: t('bankroll.batch.lossProbability'),
            value: readyValue(result, (ready) =>
                ready.lossProbability === null ? (
                    ready.lossProbabilityReason === null ? (
                        <MissingValue
                            reason={toolsText.t('missingReason.batchInputs')}
                        />
                    ) : (
                        economicsReasonText(
                            engineText,
                            ready.lossProbabilityReason,
                        )
                    )
                ) : (
                    format.simulatedShare(
                        ready.lossProbability,
                        LOSS_RISK_DRAWS,
                    )
                ),
            ),
        },
        {
            caption: t('bankroll.batch.crossCheckCaption'),
            id: 'cross-check',
            label: t('bankroll.batch.crossCheck'),
            value: readyValue(result, (ready) =>
                ready.crossCheckLossProbability === null ? (
                    <MissingValue
                        reason={toolsText.t('missingReason.batchInputs')}
                    />
                ) : (
                    format.percent(ready.crossCheckLossProbability)
                ),
            ),
        },
    ];
}
