'use client';

import { Radio } from 'lucide-react';

import { EvalLadderScope } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/AppliedEvalLadderNotice';
import { useCalculatorInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { ComputationId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ComputationId';
import { InputsSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary';
import {
    buildLiveToolModel,
    type LiveToolCalculatorInputs,
    liveToolModelCacheKey,
    LiveToolStatus,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/live/liveToolModel';
import { runSimulation } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/runSimulation';
import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SimulationFailureNotice';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { useDebouncedComputation } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation';
import { useToolRulebook } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolRulebook';
import { ValueOrMissing } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ValueOrMissing';
import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { type LiveOutputs } from '~/lib/prop-calculator';

const LIVE_DEBOUNCE_MS = 550;
const RESULT_HEADING_ID = 'live-result-heading';

export function LiveView() {
    const { t } = useText('propToolPages.live');
    const { state } = useCalculatorInputs();
    const { rulebook } = useToolRulebook();

    const modelInputs: LiveToolCalculatorInputs = {
        instrument: state.instrument,
        payoutRequestSize: state.payoutRequestSize,
        plan: state.plan,
        rrRatio: state.rrRatio,
        seed: state.seed,
        stopPoints: state.stopPoints,
        tradesPerDay: state.tradesPerDay,
        winrate: state.winrate,
    };
    const model = buildLiveToolModel(modelInputs, rulebook);
    const key =
        model.status === LiveToolStatus.Modeled
            ? liveToolModelCacheKey(modelInputs, rulebook)
            : model.status;

    const { error, pending, result } = useDebouncedComputation(
        ComputationId.Live,
        key,
        LIVE_DEBOUNCE_MS,
        (signal) =>
            model.status === LiveToolStatus.Modeled
                ? runSimulation(signal, 'live', {
                      input: packInputs(modelInputs),
                      payout: rulebook.payout,
                  })
                : null,
        null,
        model.status === LiveToolStatus.Modeled ? null : model.status,
    );

    return (
        <>
            <ToolPageHeading toolId={ToolId.Live} />
            <div className="app-prop-calculator__live mb-10 flex flex-col gap-6">
                <InputsSummary evalLadderScope={EvalLadderScope.NotUsedHere} />
                <section aria-labelledby={RESULT_HEADING_ID}>
                    <ToolPanel
                        description={
                            model.status === LiveToolStatus.Modeled &&
                            model.notes.length > 0
                                ? model.notes
                                      .map((note) => t(`note.${note}`))
                                      .join(' ')
                                : undefined
                        }
                        isComputing={
                            model.status === LiveToolStatus.Modeled && pending
                        }
                        title={t('title')}
                        titleId={RESULT_HEADING_ID}
                    >
                        {model.status === LiveToolStatus.NotModeled ? (
                            <EmptyState
                                description={t(`notModeled.${model.reason}`)}
                                icon={Radio}
                                size={EmptyStateSize.Compact}
                                title={t('noStage')}
                            />
                        ) : model.status === LiveToolStatus.Refused ? (
                            <SimulationFailureNotice
                                message={t(`refusal.${model.refusal}`)}
                            />
                        ) : (
                            <LiveComputationResult
                                error={error}
                                pending={pending}
                                result={result}
                            />
                        )}
                    </ToolPanel>
                </section>
            </div>
        </>
    );
}

function LiveComputationResult({
    error,
    pending,
    result,
}: {
    error: null | string;
    pending: boolean;
    result: LiveOutputs | null;
}) {
    if (error !== null) return <SimulationFailureNotice message={error} />;
    return (
        <LiveResultSummary out={result === null || pending ? null : result} />
    );
}

function LiveResultSummary({ out }: { out: LiveOutputs | null }) {
    const { format, t } = useText('propToolPages.live');
    return (
        <StatStrip
            isLoading={out === null}
            items={[
                {
                    id: 'bust-probability',
                    label: t('bustProbability'),
                    value:
                        out === null
                            ? null
                            : format.simulatedShare(
                                  out.liveBustProbability,
                                  out.cumulativeWithdrawalsAtHorizon.length,
                              ),
                },
                {
                    id: 'inactivity-closure',
                    label: t('inactivityClosure'),
                    value:
                        out === null
                            ? null
                            : format.simulatedShare(
                                  out.liveInactivityClosureProbability,
                                  out.cumulativeWithdrawalsAtHorizon.length,
                              ),
                },
                {
                    id: 'median-days-to-bust',
                    label: t('daysToBust'),
                    value:
                        out === null ? null : (
                            <ValueOrMissing
                                reason={t('noBust')}
                                value={format.days(out.medianDaysToBust)}
                            />
                        ),
                },
                {
                    id: 'median-days-to-first-withdrawal',
                    label: t('daysToFirstWithdrawal'),
                    value:
                        out === null ? null : (
                            <ValueOrMissing
                                reason={t('noWithdrawal')}
                                value={format.days(
                                    out.medianDaysToFirstWithdrawal,
                                )}
                            />
                        ),
                },
                {
                    id: 'withdrawals-by-horizon',
                    label: t('withdrawalsByHorizon'),
                    value:
                        out === null
                            ? null
                            : format.currency(out.cumulativeWithdrawalsP50),
                },
                {
                    id: 'expected-annual-withdrawals',
                    label: t('expectedAnnualWithdrawals'),
                    value:
                        out === null
                            ? null
                            : format.currency(out.expectedAnnualWithdrawalRate),
                },
            ]}
        />
    );
}
