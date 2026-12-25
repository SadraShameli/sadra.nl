'use client';

import { lazy, Suspense, useCallback } from 'react';

import { PlotPlaceholder } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/charts/PlotPlaceholder';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import {
    type SpendPayoutCurveRow,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import {
    DataTable,
    DataTableCardPriority,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { FieldRow } from '~/components/ui/field';
import { sentenceOf } from '~/lib/i18n/sentenceOf';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    economicsReasonText,
    LOSS_RISK_DRAWS,
} from '~/lib/prop-calculator/economics';
import { stableJson } from '~/lib/stableJson';

import { BankrollField } from './BankrollField';
import { BankrollListId } from './bankrollFields';
import { bankrollSpendPayoutCurveRequest } from './bankrollModel';
import {
    BankrollRunStatus,
    isAwaitingRequestedResult,
} from './BankrollRunStatus';
import { BankrollSection } from './BankrollSection';
import { type BankrollFields } from './useBankrollFields';
import { useBankrollVariant } from './useBankrollVariant';
import { useToolsRequest } from './useToolsRequest';

enum CurveColumn {
    Attempts = 'attempts',
    Budget = 'budget',
    ExpectedNet = 'expected-net',
    ExpectedPayouts = 'expected-payouts',
    ExpectedSpend = 'expected-spend',
    LossProbability = 'loss-probability',
    NetP10 = 'net-p10',
    NetP90 = 'net-p90',
}

const CurveChart = lazy(() => import('./CurveChart'));

export function SpendPayoutCurveCard({
    fields,
}: {
    readonly fields: BankrollFields;
}) {
    const { t } = useText('propToolPages.bankroll.curve');
    const chartText = useText('propToolPages.chart');
    const { variant } = useBankrollVariant();
    const { budgets } = fields.values;

    const requestKey =
        budgets === null ? null : stableJson({ budgets, variant });
    const buildRequest = useCallback(
        (runId: number) =>
            budgets === null
                ? null
                : bankrollSpendPayoutCurveRequest(variant, budgets, runId),
        [budgets, variant],
    );
    const worker = useToolsRequest(requestKey, buildRequest);

    const curve =
        budgets !== null &&
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.SpendPayoutCurve
            ? worker.state.result
            : null;

    const placeholder = (
        <PlotPlaceholder xAxisLabel={chartText.t('axis.budget')} />
    );

    return (
        <BankrollSection
            headingId="bankroll-spend-payout-curve-heading"
            info={t('info')}
            isComputing={isAwaitingRequestedResult(
                budgets !== null,
                worker.state,
            )}
            title={t('title')}
        >
            <FieldRow columns={2}>
                <BankrollField fields={fields} id={BankrollListId.Budgets} />
            </FieldRow>
            {curve === null ? (
                <BankrollRunStatus
                    emptyText={t('empty')}
                    isRefused={fields.hasRefused([BankrollListId.Budgets])}
                    isRequested={budgets !== null}
                    skeleton={
                        <>
                            {placeholder}
                            <CurveTable
                                attemptCost={null}
                                isLoading
                                rows={[]}
                                skeletonRows={budgets?.length}
                            />
                        </>
                    }
                    state={worker.state}
                />
            ) : (
                <>
                    <Suspense fallback={placeholder}>
                        <CurveChart rows={curve.rows} />
                    </Suspense>
                    <CurveTable
                        attemptCost={curve.attemptCost}
                        isLoading={false}
                        rows={curve.rows}
                    />
                </>
            )}
        </BankrollSection>
    );
}

function CurveTable({
    attemptCost,
    isLoading,
    rows,
    skeletonRows,
}: {
    readonly attemptCost: null | number;
    readonly isLoading: boolean;
    readonly rows: readonly SpendPayoutCurveRow[];
    readonly skeletonRows?: number;
}) {
    const engineText = useText('propEngine');
    const text = useText('propToolPages.bankroll.curve');
    const { format, t } = text;
    return (
        <DataTable
            aria-label={t('table')}
            columns={[
                {
                    accessorFn: (row) => row.budget,
                    cell: ({ row: { original: row } }) =>
                        format.currency(row.budget),
                    header: t('budget'),
                    id: CurveColumn.Budget,
                    meta: {
                        isRowHeader: true,
                        kind: DataTableColumnKind.Number,
                    },
                },
                {
                    accessorFn: (row) => row.figures?.expectedNet,
                    cell: ({ row: { original: row } }) =>
                        row.figures === null
                            ? null
                            : format.currency(row.figures.expectedNet),
                    header: t('expectedNet'),
                    id: CurveColumn.ExpectedNet,
                    meta: {
                        cardPriority: DataTableCardPriority.Main,
                        kind: DataTableColumnKind.Number,
                    },
                },
                {
                    accessorFn: (row) => row.figures?.lossProbability,
                    cell: ({ row: { original: row } }) =>
                        row.figures === null
                            ? null
                            : lossProbabilityText(text, row.figures),
                    header: t('lossProbability'),
                    id: CurveColumn.LossProbability,
                    meta: {
                        cardPriority: DataTableCardPriority.Main,
                        kind: DataTableColumnKind.Number,
                    },
                },
                {
                    accessorFn: (row) => row.figures?.expectedPayouts,
                    cell: ({ row: { original: row } }) =>
                        row.figures === null
                            ? null
                            : format.currency(row.figures.expectedPayouts),
                    header: t('expectedPayouts'),
                    id: CurveColumn.ExpectedPayouts,
                    meta: { kind: DataTableColumnKind.Number },
                },
                {
                    accessorFn: (row) => row.figures?.expectedSpend,
                    cell: ({ row: { original: row } }) =>
                        row.figures === null
                            ? null
                            : format.currency(row.figures.expectedSpend),
                    header: t('expectedSpend'),
                    id: CurveColumn.ExpectedSpend,
                    meta: { kind: DataTableColumnKind.Number },
                },
                {
                    accessorFn: (row) => row.figures?.netP10,
                    cell: ({ row: { original: row } }) =>
                        row.figures === null
                            ? null
                            : format.currency(row.figures.netP10),
                    header: t('netP10'),
                    id: CurveColumn.NetP10,
                    meta: { kind: DataTableColumnKind.Number },
                },
                {
                    accessorFn: (row) => row.figures?.netP90,
                    cell: ({ row: { original: row } }) =>
                        row.figures === null
                            ? null
                            : format.currency(row.figures.netP90),
                    header: t('netP90'),
                    id: CurveColumn.NetP90,
                    meta: { kind: DataTableColumnKind.Number },
                },
                {
                    accessorFn: (row) => row.figures?.attempts,
                    cell: ({ row: { original: row } }) =>
                        row.figures === null
                            ? null
                            : format.count(row.figures.attempts),
                    header: t('attempts'),
                    id: CurveColumn.Attempts,
                    meta: { kind: DataTableColumnKind.Number },
                },
            ]}
            data={[...rows]}
            initialSorting={[{ desc: false, id: CurveColumn.Budget }]}
            isLoading={isLoading}
            kind={DataTableKind.Comparison}
            rowId={(row) => String(row.budget)}
            rowMessage={(row) =>
                row.figures === null ? (
                    <span className="text-ink-muted">
                        {attemptCost !== null && row.budget < attemptCost
                            ? t('belowAttempt', {
                                  cost: format.currency(attemptCost),
                              })
                            : row.reason === null
                              ? t('notPriced')
                              : sentenceOf(
                                    economicsReasonText(engineText, row.reason),
                                )}
                    </span>
                ) : undefined
            }
            skeletonRows={skeletonRows}
        />
    );
}

function lossProbabilityText(
    { format }: TextContext<'propToolPages.bankroll.curve'>,
    figures: NonNullable<SpendPayoutCurveRow['figures']>,
): string {
    return format.simulatedShareWithError(
        figures.lossProbability,
        figures.lossProbabilityStandardError,
        LOSS_RISK_DRAWS,
    );
}
