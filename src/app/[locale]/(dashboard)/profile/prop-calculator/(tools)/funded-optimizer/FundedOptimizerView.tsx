'use client';

import { useMemo } from 'react';

import { useCalculatorInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { FundedColumn } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/fundedOptimizer/FundedColumn';
import {
    fundedOptimizerLiveTransferLines,
    fundedOptimizerPlacementNotes,
    fundedOptimizerPolicyText,
    fundedOptimizerRequest,
    type FundedOptimizerRow,
    fundedOptimizerRows,
    fundedOptimizerSort,
    fundedOptimizerTrialsNote,
    isEveryCandidateLosing,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/fundedOptimizer/fundedOptimizerModel';
import { useFundedSweep } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/fundedOptimizer/useFundedSweep';
import { InputsSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary';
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
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import {
    DataTableCardPriority,
    DataTableColumnKind,
} from '~/components/ui/data-table.features';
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
} from '~/lib/prop-calculator/optimize';
import { type SimInputs } from '~/lib/prop-calculator/simulator';

const RESULT_HEADING_ID = 'funded-optimizer-result-heading';

const COLUMN_ORDER = [
    FundedColumn.Policy,
    FundedColumn.MonthlyNet,
    FundedColumn.CycleNet,
    FundedColumn.Survivors,
    FundedColumn.Bust,
    FundedColumn.MonthlyPaidOut,
    FundedColumn.StillOpen,
] as const;

const MAIN_COLUMNS: ReadonlySet<FundedColumn> = new Set([
    FundedColumn.CycleNet,
    FundedColumn.MonthlyNet,
    FundedColumn.Survivors,
]);

const SORT_COLUMN: Readonly<Record<FundedSortKey, FundedColumn>> = {
    [FundedSortKey.Cycle]: FundedColumn.CycleNet,
    [FundedSortKey.Monthly]: FundedColumn.MonthlyNet,
};

export function FundedOptimizerView() {
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const { format, t } = toolText;
    const { state } = useCalculatorInputs();
    const { rulebook } = useToolRulebook();
    const sort = fundedOptimizerSort(state.objective);

    const request = useMemo(
        () => fundedOptimizerRequest(state, rulebook),
        [state, rulebook],
    );
    const sweep = useFundedSweep(request);
    const sortDescriptionInputs: SimInputs = {
        ...request.base,
        plan: state.plan,
    };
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
            <div className="app-prop-calculator__funded-optimizer flex flex-col gap-6">
                <InputsSummary />
                <section aria-labelledby={RESULT_HEADING_ID}>
                    <ToolPanel
                        description={fundedOptimizerPolicyText(
                            toolText,
                            state,
                            request,
                        )}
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
                                        sort,
                                        sortDescriptionInputs,
                                    )}
                                </p>
                                <p className="whitespace-pre-line">
                                    {t('fundedOptimizer.survivorsNote', {
                                        trials: format.count(
                                            request.base.trials,
                                        ),
                                    })}
                                </p>
                            </>
                        }
                        isComputing={
                            sweep.reason === null &&
                            (sweep.result === null ||
                                sweep.phase === WorkerTaskPhase.Running)
                        }
                        title={t('fundedOptimizer.heading')}
                        titleId={RESULT_HEADING_ID}
                    >
                        <FundedOptimizerResult
                            progress={sweep.progress}
                            reason={sweep.reason}
                            request={request}
                            result={sweep.result}
                            sort={sort}
                            state={sweep.phase}
                        />
                        {builtResult !== null &&
                            isEveryCandidateLosing(builtResult.rows, sort) && (
                                <StatusRow
                                    title={t('fundedOptimizer.allLose')}
                                    tone={StatusTone.Warn}
                                />
                            )}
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

function fundedColumn(
    column: FundedColumn,
    header: string | undefined,
): DataTableColumn<FundedOptimizerRow> {
    const isPolicy = column === FundedColumn.Policy;
    return {
        accessorFn: ({ sortValues }) => sortValues[column],
        cell: ({ row: { original } }) => {
            const standardError = original.standardErrors[column] ?? null;
            return (
                <span>
                    {original.cells[column]}
                    {standardError !== null && (
                        <span className="text-ink-muted">
                            {' '}
                            ± {standardError}
                        </span>
                    )}
                </span>
            );
        },
        header,
        id: fundedColumnId(column),
        meta: isPolicy
            ? { isRowHeader: true }
            : {
                  cardPriority: MAIN_COLUMNS.has(column)
                      ? DataTableCardPriority.Main
                      : DataTableCardPriority.Detail,
                  kind: DataTableColumnKind.Number,
              },
    };
}

function fundedColumnId(column: FundedColumn): string {
    return `funded-column-${String(column)}`;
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
    const { format } = text;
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
    const headers = fundedRowHeaders(engineText);
    return (
        <>
            <DataTable
                columns={COLUMN_ORDER.map((column) =>
                    fundedColumn(column, headers[column]),
                )}
                data={rows}
                initialSorting={[
                    { desc: true, id: fundedColumnId(SORT_COLUMN[sort]) },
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
                        completed: format.count(progress.completed),
                        total: format.count(progress.total),
                    })}
                </p>
            )}
        </>
    );
}
