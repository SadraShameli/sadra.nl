'use client';

import { useCallback, useMemo } from 'react';

import { isAwaitingToolsResult } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/BankrollRunStatus';
import { useBankrollVariant } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollVariant';
import { useToolsRequest } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useToolsRequest';
import { useCalculatorInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { SIM_DEBOUNCE_MS } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { useDebouncedValue } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Badge } from '~/components/ui/badge';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';
import { binomialStandardError } from '~/lib/prop-calculator/stats';
import { stableJson } from '~/lib/stableJson';

import { SimOutputColumn } from './simOutputColumns';
import {
    defaultTakeProfitWhatIfInputs,
    takeProfitWhatIfRequest,
    type TakeProfitWhatIfRowView,
    takeProfitWhatIfRowViews,
} from './takeProfitWhatIfModel';
import { type ToolsText } from './ToolsText';

const NUMBER = { kind: DataTableColumnKind.Number } as const;

export default function TakeProfitWhatIf() {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const { state: calculatorState } = useCalculatorInputs();
    const hasEval = !calculatorState.plan.isInstantFunded;
    const { variant } = useBankrollVariant();
    const cardInputs = useMemo(
        () => defaultTakeProfitWhatIfInputs(calculatorState.rrRatio),
        [calculatorState.rrRatio],
    );

    const requestKey = stableJson({ cardInputs, variant });
    const debouncedRequestKey = useDebouncedValue(requestKey, SIM_DEBOUNCE_MS);
    const buildRequest = useCallback(
        (runId: number) => takeProfitWhatIfRequest(variant, cardInputs, runId),
        [cardInputs, variant],
    );
    const worker = useToolsRequest(debouncedRequestKey, buildRequest);

    const rows =
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.TakeProfitRows
            ? takeProfitWhatIfRowViews(
                  worker.state.result.rows,
                  cardInputs.anchorRrRatio,
              )
            : null;
    const failureReason =
        worker.state.phase === ToolsWorkerPhase.Failed
            ? worker.state.reason
            : null;
    const isComputing =
        isAwaitingToolsResult(worker.state) ||
        requestKey !== debouncedRequestKey;

    const columns = useMemo<DataTableColumn<TakeProfitWhatIfRowView>[]>(
        () => [
            {
                cell: ({ row: { original: row } }) => (
                    <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                        {format.ratio(row.rrRatio)}
                        {row.isAnchor && (
                            <Badge>{t('takeProfit.documented')}</Badge>
                        )}
                    </span>
                ),
                header: t('inputs.rewardToRisk'),
                id: 'rr',
                meta: { isRowHeader: true },
            },
            {
                cell: ({ row: { original: row } }) =>
                    format.currency(row.expectedMonthlyNet),
                header: t('column.monthlyNet'),
                id: SimOutputColumn.MonthlyNet,
                meta: NUMBER,
            },
            {
                cell: ({ row: { original: row } }) =>
                    format.currency(row.expectedNet),
                header: t('column.cycleNet'),
                id: SimOutputColumn.CycleNet,
                meta: NUMBER,
            },
            {
                cell: ({ row: { original: row } }) =>
                    row.isAnchor
                        ? format.exactPercent(row.winrate)
                        : format.percent(row.winrate),
                header: t('inputs.winrate'),
                id: 'win-rate',
                meta: NUMBER,
            },
            ...(hasEval ? evalColumns(toolsText) : []),
        ],
        [format, hasEval, t, toolsText],
    );

    return (
        <section aria-labelledby="take-profit-what-if-heading">
            <ToolPanel
                description={t('takeProfit.description')}
                isComputing={isComputing}
                title={t('takeProfit.title')}
                titleId="take-profit-what-if-heading"
            >
                {rows === null && failureReason !== null ? (
                    <Alert variant="destructive">
                        <AlertDescription>{failureReason}</AlertDescription>
                    </Alert>
                ) : (
                    <DataTable
                        columns={columns}
                        data={rows === null ? [] : [...rows]}
                        isCurrentRow={(row) => row.isAnchor}
                        isLoading={rows === null}
                        kind={DataTableKind.Sequence}
                        rowId={(row) => String(row.rrRatio)}
                        skeletonRows={cardInputs.rrCandidates.length}
                    />
                )}
            </ToolPanel>
        </section>
    );
}

function evalColumns({
    format,
    t,
}: ToolsText): DataTableColumn<TakeProfitWhatIfRowView>[] {
    return [
        {
            cell: ({ row: { original: row } }) =>
                format.simulatedShareWithError(
                    row.attemptPassProbability,
                    binomialStandardError(
                        row.attemptPassProbability,
                        row.trials,
                    ),
                    row.trials,
                ),
            header: t('column.evalPass'),
            id: SimOutputColumn.EvalPass,
            meta: NUMBER,
        },
        {
            cell: ({ row: { original: row } }) =>
                format.days(row.daysToPassP50),
            header: t('column.days'),
            id: SimOutputColumn.Days,
            meta: NUMBER,
        },
    ];
}
