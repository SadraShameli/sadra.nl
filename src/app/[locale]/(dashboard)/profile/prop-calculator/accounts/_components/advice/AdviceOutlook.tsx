'use client';

import { isPayoutAfterBalance } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/isPayoutAfterBalance';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { useText } from '~/lib/i18n/useText';
import { TradingPhase } from '~/lib/prop-calculator';

import { simulationAssumptionsOf } from './adviceNotes';
import {
    AdviceKind,
    type AdviceModel,
    type ReadyAdvice,
    useAdvice,
} from './AdviceProvider';
import {
    valueCumulativeTriggerOf,
    valueRunBasisNoteOf,
    valueRunNoteOf,
    ValueSectionKind,
    valueSentLiveShareOf,
} from './adviceValueModel';
import { AdviceDisplayKind } from './adviceViewModel';
import { AssumptionsList } from './AssumptionsList';
import { type LastFigures, oldestRunOf } from './lastFigures';
import { DpAdviceSection, OptimaTable } from './OptimaTable';
import { type ValueFigures } from './outlookFigures';
import { ReasonsList } from './ReasonsList';
import { AdviceValuesPhase, OptimaPhase } from './useAccountAdvice';
import {
    NextTradeValue,
    RiskCandidates,
    valuesProblemOf,
} from './ValueSections';

export interface AdviceRun {
    readonly last: LastFigures<unknown> | null;
}

export function AdviceOutlook() {
    const advice = useAdvice();
    const { t } = useText('propAccountDetail');
    if (advice.kind === AdviceKind.Notice) return null;
    if (advice.kind === AdviceKind.Pending) {
        return (
            <>
                <ToolPanel title={t('advicePanel.section.nextTrade')}>
                    <NextTradeValue figures={null} />
                </ToolPanel>
                <ToolPanel title={t('advicePanel.section.candidates')}>
                    <RiskCandidates figures={null} />
                </ToolPanel>
                <ToolPanel title={t('advicePanel.section.optima')}>
                    <OptimaTable isLoading rows={[]} />
                </ToolPanel>
            </>
        );
    }
    return <ReadyOutlook advice={advice} />;
}

export function adviceRunOf(advice: AdviceModel): AdviceRun | null {
    if (
        advice.kind !== AdviceKind.Ready ||
        isPayoutAfterBalance(advice.input.account)
    ) {
        return null;
    }
    const isOptimaRunning = advice.state.optima.phase === OptimaPhase.Loading;
    const isValueRunning =
        advice.state.values.phase === AdviceValuesPhase.Loading;
    if (!isOptimaRunning && !isValueRunning) return null;
    return {
        last: oldestRunOf([
            isOptimaRunning ? advice.lastOptima : null,
            isValueRunning ? advice.lastValues : null,
        ]),
    };
}

function hasLiveTransferNotes(figures: null | ValueFigures): boolean {
    const candidates = figures?.candidates;
    return (
        candidates?.kind === ValueSectionKind.Ready &&
        candidates.view.liveTransferNotes.length > 0
    );
}

function ReadyOutlook({ advice }: { readonly advice: ReadyAdvice }) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const engineText = useText('propEngine');
    const { dpAdvice, input, lastOptima, lastValues, state, views } = advice;
    const { view } = views;
    if (
        view.kind !== AdviceDisplayKind.Ready ||
        isPayoutAfterBalance(input.account)
    ) {
        return null;
    }
    const { optima, values } = state;
    const { trials } = view.provenance;
    const outcome =
        values.phase === AdviceValuesPhase.Ready ? values.result : null;
    const valueFigures =
        outcome === null ? (lastValues?.figures ?? null) : views.valueView;
    const request = input.input.values ?? null;
    const runNote =
        request === null
            ? undefined
            : valueRunNoteOf(
                  text,
                  engineText,
                  request,
                  valueSentLiveShareOf(outcome),
                  valueCumulativeTriggerOf(outcome),
              );
    const candidatesNote =
        request === null || !hasLiveTransferNotes(valueFigures)
            ? runNote
            : valueRunBasisNoteOf(text, engineText, request);
    const problem = valuesProblemOf(values);
    const isValueRunning = values.phase === AdviceValuesPhase.Loading;
    const isOptimaRunning = optima.phase === OptimaPhase.Loading;
    const optimaRows = advice.optimaRows ?? lastOptima?.figures ?? null;
    return (
        <>
            <ToolPanel
                info={
                    <>
                        <p>{t('adviceValue.valueBasis')}</p>
                        <p>{t('adviceValue.margin')}</p>
                        {valueFigures?.boundaryNote != null && (
                            <p>{valueFigures.boundaryNote}</p>
                        )}
                        {runNote !== undefined && <p>{runNote}</p>}
                        {input.phase === TradingPhase.Funded &&
                            advice.entry.stopPoints !== null && (
                                <p>{t('advicePanel.values.atStop')}</p>
                            )}
                    </>
                }
                isComputing={isValueRunning}
                title={t('advicePanel.section.nextTrade')}
            >
                {problem ?? <NextTradeValue figures={valueFigures} />}
            </ToolPanel>
            <ToolPanel
                description={t('advicePanel.candidates.documentedStays')}
                info={candidatesNote}
                isComputing={isValueRunning}
                title={t('advicePanel.section.candidates')}
            >
                {problem ?? <RiskCandidates figures={valueFigures} />}
            </ToolPanel>
            <ToolPanel
                info={
                    <>
                        {view.reasons.length === 0 ? (
                            <p>{t('advicePanel.reasonsEmpty')}</p>
                        ) : (
                            <ReasonsList reasons={view.reasons} />
                        )}
                        <AssumptionsList
                            assumptions={simulationAssumptionsOf(
                                view.assumptions,
                            )}
                        />
                        {trials !== null && (
                            <p>
                                {t('adviceView.simulations', {
                                    trials: text.format.count(trials),
                                })}
                            </p>
                        )}
                    </>
                }
                isComputing={isOptimaRunning}
                title={t('advicePanel.section.optima')}
            >
                {optima.phase === OptimaPhase.Failed && (
                    <div className="flex flex-col gap-2">
                        <QueryErrorNotice
                            message={optima.reason}
                            title={t('advicePanel.computeFailed')}
                        />
                        <Button
                            className="self-start"
                            onClick={optima.retry}
                            variant="outline"
                        >
                            {t('advicePanel.retry')}
                        </Button>
                    </div>
                )}
                {optima.phase !== OptimaPhase.Failed && (
                    <OptimaTable
                        isLoading={optimaRows === null}
                        rows={optimaRows ?? []}
                    />
                )}
            </ToolPanel>
            {(dpAdvice.isError || (dpAdvice.data?.length ?? 0) > 0) && (
                <ToolPanel title={t('advicePanel.section.dp')}>
                    <DpAdviceSection query={dpAdvice} />
                </ToolPanel>
            )}
        </>
    );
}
