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
import { SampledText } from '~/components/SampledText';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Badge } from '~/components/ui/badge';
import { DataTable, DataTableKind } from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';
import { stableJson } from '~/lib/stableJson';

import {
    defaultTakeProfitWhatIfInputs,
    takeProfitWhatIfNonAnchorLabel,
    takeProfitWhatIfRequest,
    takeProfitWhatIfRowViews,
} from './takeProfitWhatIfModel';

enum TakeProfitColumn {
    CycleNet = 'cycle-net',
    DaysToPass = 'days-to-pass',
    MonthlyNet = 'monthly-net',
    Note = 'note',
    PassProbability = 'pass-probability',
    Rr = 'rr',
    WinRate = 'win-rate',
}

export default function TakeProfitWhatIf() {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const { state: calculatorState } = useCalculatorInputs();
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
                  toolsText,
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
                        columns={[
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="font-mono">
                                        {format.fixed(row.rrRatio, 2)}
                                    </span>
                                ),
                                header: t('takeProfit.rr'),
                                id: TakeProfitColumn.Rr,
                                meta: { isRowHeader: true },
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="font-mono">
                                        {format.percent(row.winrate)}
                                    </span>
                                ),
                                header: t('takeProfit.winRate'),
                                id: TakeProfitColumn.WinRate,
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="font-mono">
                                        {format.simulatedShare(
                                            row.attemptPassProbability,
                                            row.trials,
                                        )}
                                    </span>
                                ),
                                header: t('takeProfit.passProbability'),
                                id: TakeProfitColumn.PassProbability,
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="font-mono">
                                        {format.fixed(row.daysToPassP50, 0)}
                                    </span>
                                ),
                                header: t('takeProfit.daysToPass'),
                                id: TakeProfitColumn.DaysToPass,
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="font-mono">
                                        {format.wholeOrCentsCurrency(
                                            row.expectedMonthlyNet,
                                        )}
                                    </span>
                                ),
                                header: t('column.monthlyNet'),
                                id: TakeProfitColumn.MonthlyNet,
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <span className="font-mono">
                                        {format.wholeOrCentsCurrency(
                                            row.expectedNet,
                                        )}
                                    </span>
                                ),
                                header: t('takeProfit.cycleNet'),
                                id: TakeProfitColumn.CycleNet,
                            },
                            {
                                cell: ({ row: { original: row } }) => (
                                    <Badge className="max-w-full min-w-0 wrap-anywhere whitespace-normal">
                                        {row.label}
                                    </Badge>
                                ),
                                header: t('takeProfit.note'),
                                id: TakeProfitColumn.Note,
                                meta: {
                                    pending: (index) => (
                                        <Badge className="max-w-full min-w-0 wrap-anywhere whitespace-normal">
                                            <SampledText>
                                                {cardInputs.rrCandidates[
                                                    index
                                                ] === cardInputs.anchorRrRatio
                                                    ? t('takeProfit.documented')
                                                    : takeProfitWhatIfNonAnchorLabel(
                                                          toolsText,
                                                          cardInputs.anchorRrRatio,
                                                      )}
                                            </SampledText>
                                        </Badge>
                                    ),
                                },
                            },
                        ]}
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
