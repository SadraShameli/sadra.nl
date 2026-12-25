'use client';

import { useCallback } from 'react';

import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import {
    type SameEvOutcome,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip } from '~/components/StatStrip';
import { useText } from '~/lib/i18n/useText';
import { LOSS_RISK_DRAWS } from '~/lib/prop-calculator/economics';
import { stableJson } from '~/lib/stableJson';

import { BankrollNumberId } from './bankrollFields';
import {
    bankrollSameEvRequest,
    bankrollVariantWithRisk,
} from './bankrollModel';
import {
    BankrollRunStatus,
    isAwaitingRequestedResult,
} from './BankrollRunStatus';
import { BankrollSection } from './BankrollSection';
import { readyValue } from './bankrollStatItems';
import { type BankrollFields } from './useBankrollFields';
import { useBankrollVariant } from './useBankrollVariant';
import { useToolsRequest } from './useToolsRequest';

export function SameEvCard({ fields }: { readonly fields: BankrollFields }) {
    const { t } = useText('propToolPages.bankroll.sameEv');
    const { variant: variantA } = useBankrollVariant();

    const { bankroll, riskB } = fields.values;

    const variantB =
        riskB === null ? null : bankrollVariantWithRisk(variantA, riskB);

    const canRun = variantB !== null && bankroll !== null;
    const requestKey = canRun
        ? stableJson({ bankroll, variantA, variantB })
        : null;

    const buildRequest = useCallback(
        (runId: number) =>
            variantB === null || bankroll === null
                ? null
                : bankrollSameEvRequest([variantA, variantB], bankroll, runId),
        [bankroll, variantA, variantB],
    );
    const worker = useToolsRequest(requestKey, buildRequest);

    const results =
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.SameEv
            ? worker.state.result.results
            : null;

    return (
        <BankrollSection
            headingId="bankroll-same-ev-heading"
            info={t('info')}
            isComputing={isAwaitingRequestedResult(canRun, worker.state)}
            title={t('title')}
        >
            {results === null ? (
                <BankrollRunStatus
                    emptyText={t('empty')}
                    isRefused={fields.hasRefused([
                        BankrollNumberId.Bankroll,
                        BankrollNumberId.RiskB,
                    ])}
                    isRequested={canRun}
                    skeleton={
                        <>
                            <StrategyOutcome label="A" outcome={null} />
                            <StrategyOutcome label="B" outcome={null} />
                        </>
                    }
                    state={worker.state}
                />
            ) : (
                <>
                    <StrategyOutcome label="A" outcome={results[0]} />
                    <StrategyOutcome label="B" outcome={results[1]} />
                </>
            )}
        </BankrollSection>
    );
}

function StrategyOutcome({
    label,
    outcome,
}: {
    readonly label: string;
    readonly outcome: null | SameEvOutcome;
}) {
    const toolsText = useText('propTools');
    const { format, t } = useText('propToolPages.bankroll');
    return (
        <div className="flex flex-col gap-3">
            <PanelSubheading>
                {t('strategy.heading', { label })}
            </PanelSubheading>
            <StatStrip
                isLoading={outcome === null}
                items={[
                    {
                        id: 'ev-per-attempt',
                        label: t('sameEv.evPerAttempt'),
                        value: readyValue(outcome, (ready) =>
                            format.currency(ready.evPerAttempt),
                        ),
                    },
                    {
                        id: 'no-payout',
                        label: t('sameEv.noPayout'),
                        value: readyValue(outcome, (ready) =>
                            ready.noPayoutProbability === null ? (
                                <MissingValue
                                    reason={toolsText.t(
                                        'missingReason.lossOutcome',
                                    )}
                                />
                            ) : (
                                format.simulatedShare(
                                    ready.noPayoutProbability,
                                    ready.noPayoutTrials,
                                )
                            ),
                        ),
                    },
                    {
                        id: 'loss-risk',
                        label: t('sameEv.lossRisk'),
                        value: readyValue(outcome, (ready) =>
                            ready.lossRisk === null ? (
                                <MissingValue
                                    reason={toolsText.t(
                                        'missingReason.lossOutcome',
                                    )}
                                />
                            ) : (
                                format.simulatedShare(
                                    ready.lossRisk,
                                    LOSS_RISK_DRAWS,
                                )
                            ),
                        ),
                    },
                ]}
            />
        </div>
    );
}
