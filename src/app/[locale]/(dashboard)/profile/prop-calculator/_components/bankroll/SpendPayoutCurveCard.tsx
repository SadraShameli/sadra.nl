'use client';

import { lazy, Suspense, useCallback, useMemo, useState } from 'react';

import { PlotPlaceholder } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/charts/PlotPlaceholder';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import {
    type SpendPayoutCurveRow,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { DataTable, DataTableKind } from '~/components/ui/data-table';
import { FieldError } from '~/components/ui/field';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    economicsReasonText,
    LOSS_RISK_DRAWS,
} from '~/lib/prop-calculator/economics';
import { stableJson } from '~/lib/stableJson';

import { BankrollField, BankrollFieldKind } from './BankrollField';
import {
    bankrollListIssue,
    bankrollSpendPayoutCurveRequest,
    parseBankrollDollarCandidateList,
} from './bankrollModel';
import {
    BankrollRunStatus,
    isAwaitingRequestedResult,
} from './BankrollRunStatus';
import { BankrollSection } from './BankrollSection';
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

const MAX_BUDGETS = 10;

const CurveChart = lazy(() => import('./CurveChart'));

export function SpendPayoutCurveCard() {
    const { t } = useText('propToolPages.bankroll.curve');
    const chartText = useText('propToolPages.chart');
    const { variant } = useBankrollVariant();
    const [budgetsText, setBudgetsText] = useState('');

    const budgets = useMemo(
        () => parseBankrollDollarCandidateList(budgetsText),
        [budgetsText],
    );
    const isTooMany = budgets !== null && budgets.length > MAX_BUDGETS;
    const requestBudgets = isTooMany ? null : budgets;

    const requestKey =
        requestBudgets === null
            ? null
            : stableJson({ requestBudgets, variant });
    const buildRequest = useCallback(
        (runId: number) =>
            requestBudgets === null
                ? null
                : bankrollSpendPayoutCurveRequest(
                      variant,
                      requestBudgets,
                      runId,
                  ),
        [requestBudgets, variant],
    );
    const worker = useToolsRequest(requestKey, buildRequest);

    const rows =
        requestBudgets !== null &&
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.SpendPayoutCurve
            ? worker.state.result.rows
            : null;

    const placeholder = (
        <PlotPlaceholder xAxisLabel={chartText.t('axis.budget')} />
    );

    return (
        <BankrollSection
            headingId="bankroll-spend-payout-curve-heading"
            info={t('info')}
            inputs={
                <BankrollField
                    id="bankroll-curve-budgets"
                    info={t('budgetsInfo', { max: String(MAX_BUDGETS) })}
                    isInvalid={isTooMany}
                    kind={BankrollFieldKind.List}
                    label={t('budgets')}
                    listIssue={bankrollListIssue(budgetsText, budgets)}
                    onChange={setBudgetsText}
                    placeholder={t('budgetsPlaceholder')}
                >
                    {isTooMany ? (
                        <FieldError>
                            {t('tooMany', { max: String(MAX_BUDGETS) })}
                        </FieldError>
                    ) : null}
                </BankrollField>
            }
            isComputing={isAwaitingRequestedResult(
                requestBudgets !== null,
                worker.state,
            )}
            results={
                rows === null ? (
                    <BankrollRunStatus
                        emptyText={t('empty')}
                        isRequested={requestBudgets !== null}
                        skeleton={
                            <>
                                {placeholder}
                                <CurveTable
                                    isLoading
                                    rows={[]}
                                    skeletonRows={requestBudgets?.length}
                                />
                            </>
                        }
                        state={worker.state}
                    />
                ) : (
                    <>
                        <Suspense fallback={placeholder}>
                            <CurveChart rows={rows} />
                        </Suspense>
                        <CurveTable isLoading={false} rows={rows} />
                    </>
                )
            }
            title={t('title')}
        />
    );
}

function CurveTable({
    isLoading,
    rows,
    skeletonRows,
}: {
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
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {format.wholeOrCentsCurrency(row.budget)}
                        </span>
                    ),
                    header: t('budget'),
                    id: CurveColumn.Budget,
                    meta: { isRowHeader: true },
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures?.attempts}
                        </span>
                    ),
                    header: t('attempts'),
                    id: CurveColumn.Attempts,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : format.wholeOrCentsCurrency(
                                      row.figures.expectedSpend,
                                  )}
                        </span>
                    ),
                    header: t('expectedSpend'),
                    id: CurveColumn.ExpectedSpend,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : format.wholeOrCentsCurrency(
                                      row.figures.expectedPayouts,
                                  )}
                        </span>
                    ),
                    header: t('expectedPayouts'),
                    id: CurveColumn.ExpectedPayouts,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : format.wholeOrCentsCurrency(
                                      row.figures.expectedNet,
                                  )}
                        </span>
                    ),
                    header: t('expectedNet'),
                    id: CurveColumn.ExpectedNet,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : format.wholeOrCentsCurrency(
                                      row.figures.netP10,
                                  )}
                        </span>
                    ),
                    header: t('netP10'),
                    id: CurveColumn.NetP10,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : format.wholeOrCentsCurrency(
                                      row.figures.netP90,
                                  )}
                        </span>
                    ),
                    header: t('netP90'),
                    id: CurveColumn.NetP90,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : lossProbabilityText(text, row.figures)}
                        </span>
                    ),
                    header: t('lossProbability'),
                    id: CurveColumn.LossProbability,
                },
            ]}
            data={[...rows]}
            isLoading={isLoading}
            kind={DataTableKind.Sequence}
            rowId={(row) => String(row.budget)}
            rowMessage={(row) =>
                row.figures === null ? (
                    <span className="text-ink-muted">
                        {row.reason === null
                            ? t('notPriced')
                            : economicsReasonText(engineText, row.reason)}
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
