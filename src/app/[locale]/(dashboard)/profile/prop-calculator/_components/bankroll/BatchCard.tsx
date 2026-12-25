'use client';

import { useCallback } from 'react';

import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import {
    type BatchToolsSummary,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { MissingValue } from '~/components/MissingValue';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { FieldRow } from '~/components/ui/field';
import { useText } from '~/lib/i18n/useText';
import {
    economicsReasonText,
    LOSS_RISK_DRAWS,
} from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { stableJson } from '~/lib/stableJson';

import { BankrollField } from './BankrollField';
import { BankrollNumberId } from './bankrollFields';
import { bankrollExplicitBatchRequest } from './bankrollModel';
import {
    BankrollRunStatus,
    isAwaitingRequestedResult,
} from './BankrollRunStatus';
import { BankrollSection } from './BankrollSection';
import { readyValue } from './bankrollStatItems';
import { type BankrollFields } from './useBankrollFields';
import { useBankrollVariant } from './useBankrollVariant';
import { useToolsRequest } from './useToolsRequest';

export function BatchCard({ fields }: { readonly fields: BankrollFields }) {
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const { t } = useText('propToolPages.bankroll.batch');
    const { variant } = useBankrollVariant();

    const { attempts } = fields.values;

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

    const isRequested = attempts !== null;
    return (
        <BankrollSection
            headingId="bankroll-batch-heading"
            info={
                <>
                    <p>{t('info')}</p>
                    <p>{t('compoundDistribution')}</p>
                </>
            }
            isComputing={isAwaitingRequestedResult(isRequested, worker.state)}
            title={t('title')}
        >
            <FieldRow columns={4}>
                <BankrollField fields={fields} id={BankrollNumberId.Attempts} />
            </FieldRow>
            {result === null ? (
                <BankrollRunStatus
                    emptyText={t('empty')}
                    isRefused={fields.hasRefused([BankrollNumberId.Attempts])}
                    isRequested={isRequested}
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
                    items={batchItems(toolText, toolsText, engineText, result)}
                />
            )}
        </BankrollSection>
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
                    format.currency(ready.meanNet)
                ),
            ),
        },
        {
            id: 'funded-value-ratio',
            info: t('bankroll.batch.fundedValueRatioInfo'),
            label: t('bankroll.batch.fundedValueRatio'),
            value: readyValue(result, (ready) =>
                ready.fundedValueToAttemptCostRatio === null ? (
                    <MissingValue
                        reason={toolsText.t('missingReason.batchInputs')}
                    />
                ) : (
                    format.currency(ready.fundedValueToAttemptCostRatio, 2)
                ),
            ),
        },
        {
            id: 'loss-probability',
            label: t('bankroll.batch.lossProbability'),
            value: readyValue(result, (ready) =>
                ready.lossProbability === null ? (
                    <MissingValue
                        reason={
                            ready.lossProbabilityReason === null
                                ? toolsText.t('missingReason.batchInputs')
                                : economicsReasonText(
                                      engineText,
                                      ready.lossProbabilityReason,
                                  )
                        }
                    />
                ) : (
                    format.simulatedShare(
                        ready.lossProbability,
                        LOSS_RISK_DRAWS,
                    )
                ),
            ),
        },
    ];
}
