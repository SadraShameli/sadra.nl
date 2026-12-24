'use client';

import { useCallback, useState } from 'react';

import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import {
    type SameEvOutcome,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip } from '~/components/StatStrip';
import { useText } from '~/lib/i18n/useText';
import { type Dollars } from '~/lib/prop-calculator';
import { LOSS_RISK_DRAWS } from '~/lib/prop-calculator/economics';
import { stableJson } from '~/lib/stableJson';

import { BankrollField } from './BankrollField';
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
import { parseBankrollDollarsField } from './bankrollUrlState';
import { StrategyBRiskField } from './StrategyBRiskField';
import { useBankrollVariant } from './useBankrollVariant';
import { useToolsRequest } from './useToolsRequest';

const RISK_B_CONFLICT_MESSAGE_ID = 'bankroll-same-ev-risk-b-conflict';

export function SameEvCard() {
    const { t } = useText('propToolPages.bankroll.sameEv');
    const { variant: variantA } = useBankrollVariant();

    const [riskB, setRiskB] = useState<Dollars | null>(null);
    const [bankroll, setBankroll] = useState<Dollars | null>(null);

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
            inputs={
                <>
                    <BankrollField
                        id="bankroll-same-ev-bankroll"
                        info={t('bankrollInfo')}
                        label={t('bankroll')}
                        onChange={(raw) =>
                            setBankroll(parseBankrollDollarsField(raw))
                        }
                        placeholder={t('bankrollPlaceholder')}
                    />
                    <StrategyBRiskField
                        conflictId={RISK_B_CONFLICT_MESSAGE_ID}
                        id="bankroll-same-ev-risk-b"
                        onChange={setRiskB}
                        risk={riskB}
                    />
                </>
            }
            isComputing={isAwaitingRequestedResult(canRun, worker.state)}
            results={
                results === null ? (
                    <BankrollRunStatus
                        emptyText={t('empty')}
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
                )
            }
            title={t('title')}
        />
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
                            format.wholeOrCentsCurrency(ready.evPerAttempt),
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
