'use client';

import { useMemo } from 'react';

import { useCalculatorInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import {
    fundedOptimizerLiveTransferLines,
    fundedOptimizerPlacementNotes,
    fundedOptimizerPolicyBasis,
    fundedOptimizerRanking,
    fundedOptimizerRequest,
    fundedOptimizerRows,
    fundedOptimizerTrialsNote,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/fundedOptimizer/fundedOptimizerModel';
import { useFundedSweep } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/fundedOptimizer/useFundedSweep';
import { InputsSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary';
import {
    ObjectiveNotes,
    ObjectiveSelect,
    useCalculatorObjectiveChip,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ObjectiveChip';
import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SimulationFailureNotice';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { useToolRulebook } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolRulebook';
import { WorkerTaskPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/workerTaskState';
import {
    type FundedSweepProgress,
    type FundedSweepRequest,
    type FundedSweepResult,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/fundedSweepWorkerMessages';
import { FilterToolbar } from '~/components/FilterToolbar';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { DataTable, DataTableKind } from '~/components/ui/data-table';
import { type FullTextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    DEFAULT_FUNDED_FLAT_CANDIDATES,
    FundedCandidateBuildKind,
    FundedCandidateRefusal,
    type FundedCandidateRefusalDetail,
    fundedRowHeaders,
    fundedSortDescription,
    FundedSortKey,
    fundedSurvivorsNote,
} from '~/lib/prop-calculator/optimize';
import { type SimInputs } from '~/lib/prop-calculator/simulator';

function fundedColumnId(index: number): string {
    return `funded-column-${String(index)}`;
}

const RESULT_HEADING_ID = 'funded-optimizer-result-heading';

const POLICY_COLUMN_INDEX = 0;

const SORT_COLUMN_INDEX: Readonly<Record<FundedSortKey, number>> = {
    [FundedSortKey.Cycle]: 1,
    [FundedSortKey.Monthly]: 3,
};

export function FundedOptimizerView() {
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const { t } = toolText;
    const { state } = useCalculatorInputs();
    const { rulebook } = useToolRulebook();
    const ranking = fundedOptimizerRanking(
        toolText,
        toolsText,
        engineText,
        state.objective,
    );
    const objectiveChip = useCalculatorObjectiveChip();

    const request = useMemo(
        () => fundedOptimizerRequest(state, rulebook),
        [state, rulebook],
    );
    const sweep = useFundedSweep(request);
    const sortDescriptionInputs: SimInputs = {
        ...request.base,
        plan: state.plan,
    };
    const policyBasis = useMemo(
        () => fundedOptimizerPolicyBasis(state),
        [state],
    );
    const builtResult =
        sweep.reason === null &&
        sweep.phase !== WorkerTaskPhase.Running &&
        sweep.result?.kind === FundedCandidateBuildKind.Built
            ? sweep.result
            : null;
    const trialsNote = fundedOptimizerTrialsNote(toolText, state.trials);
    const notes =
        builtResult === null
            ? []
            : [
                  ...(trialsNote === null ? [] : [trialsNote]),
                  ...fundedOptimizerLiveTransferLines(
                      engineText,
                      state.plan,
                      state.liveTransferHazard,
                      builtResult.rows,
                  ),
                  ...fundedOptimizerPlacementNotes(
                      toolText,
                      engineText,
                      state.plan,
                      request,
                      builtResult,
                  ),
              ];

    return (
        <>
            <ToolPageHeading toolId={ToolId.FundedOptimizer} />
            <div className="app-prop-calculator__funded-optimizer mb-10 flex flex-col gap-6">
                <InputsSummary />
                <section aria-labelledby={RESULT_HEADING_ID}>
                    <ToolPanel
                        description={t('fundedOptimizer.basis', {
                            cushion: t(
                                `fundedOptimizer.policyBasis.${policyBasis.cushion}`,
                            ),
                            lifetimeCap: t(
                                `fundedOptimizer.lifetimeCapBasis.${request.policy.lifetimePayoutCapBasis}`,
                            ),
                            payoutRequest: t(
                                `fundedOptimizer.policyBasis.${policyBasis.payoutRequest}`,
                            ),
                        })}
                        info={
                            <>
                                {notes.length > 0 && (
                                    <ul className="flex flex-col gap-1">
                                        {notes.map((note, index) => (
                                            <li
                                                className="first-letter:uppercase"
                                                key={String(index)}
                                            >
                                                {note}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <p className="whitespace-pre-line">
                                    {fundedSortDescription(
                                        engineText,
                                        ranking.sort,
                                        sortDescriptionInputs,
                                    )}
                                </p>
                                <p className="whitespace-pre-line">
                                    {fundedSurvivorsNote(
                                        engineText,
                                        request.base.trials,
                                    )}
                                </p>
                            </>
                        }
                        isComputing={
                            sweep.reason === null &&
                            (sweep.result === null ||
                                sweep.phase === WorkerTaskPhase.Running)
                        }
                        title={ranking.heading}
                        titleId={RESULT_HEADING_ID}
                    >
                        <FilterToolbar label={t('fundedOptimizer.toolbar')}>
                            <ObjectiveSelect
                                objective={objectiveChip.objective}
                                onChange={objectiveChip.onChange}
                            />
                        </FilterToolbar>
                        <FundedOptimizerResult
                            progress={sweep.progress}
                            reason={sweep.reason}
                            request={request}
                            result={sweep.result}
                            sort={ranking.sort}
                            state={sweep.phase}
                        />
                        <ObjectiveNotes
                            choiceNotes={objectiveChip.choiceNotes}
                            note={objectiveChip.note}
                        />
                    </ToolPanel>
                </section>
            </div>
        </>
    );
}

function describeFundedSweepRefusal(
    { t, writeError }: FullTextContext<'propToolPages.fundedOptimizer'>,
    refusal: FundedCandidateRefusalDetail,
): string {
    switch (refusal.kind) {
        case FundedCandidateRefusal.InvalidLists: {
            return t('refusal.invalid-lists', {
                issues: writeError(refusal.issues),
            });
        }
        case FundedCandidateRefusal.LadderRungBelowOneContract:
        case FundedCandidateRefusal.NoCandidates:
        case FundedCandidateRefusal.PercentNeedsStop: {
            return t(`refusal.${refusal.kind}`);
        }
    }
}

function FundedOptimizerResult({
    progress,
    reason,
    request,
    result,
    sort,
    state,
}: {
    progress: FundedSweepProgress | null;
    reason: null | string;
    request: FundedSweepRequest;
    result: FundedSweepResult | null;
    sort: FundedSortKey;
    state: WorkerTaskPhase;
}) {
    const engineText = useText('propEngine');
    const text = useText('propToolPages.fundedOptimizer');
    if (reason !== null) return <SimulationFailureNotice message={reason} />;
    const isPending = result === null || state === WorkerTaskPhase.Running;
    if (!isPending && result.kind === FundedCandidateBuildKind.Refused) {
        return (
            <StatusRow
                title={describeFundedSweepRefusal(text, result.refusal)}
                tone={StatusTone.Warn}
            />
        );
    }
    const rows =
        isPending || result.kind === FundedCandidateBuildKind.Refused
            ? []
            : fundedOptimizerRows(
                  engineText,
                  result.rows,
                  sort,
                  request.base.trials,
              );
    return (
        <>
            <DataTable
                columns={fundedRowHeaders(engineText).map((label, index) => ({
                    accessorFn: (row: (typeof rows)[number]) =>
                        row.sortValues[index],
                    cell: ({
                        row: { original: row },
                    }: {
                        row: { original: (typeof rows)[number] };
                    }) => {
                        const standardError = row.standardErrors[index] ?? null;
                        return (
                            <span className="whitespace-nowrap tabular-nums">
                                {standardError === null
                                    ? row.cells[index]
                                    : text.t('standardError', {
                                          standardError,
                                          value: row.cells[index] ?? '',
                                      })}
                            </span>
                        );
                    },
                    header: label,
                    id: fundedColumnId(index),
                    meta: { isRowHeader: index === POLICY_COLUMN_INDEX },
                }))}
                data={[...rows]}
                initialSorting={[
                    { desc: true, id: fundedColumnId(SORT_COLUMN_INDEX[sort]) },
                ]}
                isLoading={isPending}
                key={sort}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.id}
                skeletonRows={DEFAULT_FUNDED_FLAT_CANDIDATES.length}
            />
            {isPending && progress !== null && (
                <p className="text-xs text-muted-foreground" role="status">
                    {text.t('progress', {
                        completed: String(progress.completed),
                        total: String(progress.total),
                    })}
                </p>
            )}
        </>
    );
}
