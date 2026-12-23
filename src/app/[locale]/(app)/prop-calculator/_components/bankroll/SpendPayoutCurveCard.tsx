'use client';

import dynamic from 'next/dynamic';
import { useCallback, useMemo, useState } from 'react';

import { ToolsWorkerPhase } from '~/app/[locale]/(app)/prop-calculator/_components/useToolsWorker';
import {
    type SpendPayoutCurveRow,
    ToolsResponseKind,
} from '~/app/[locale]/(app)/prop-calculator/_workers/toolsWorkerMessages';
import { ChartSkeleton } from '~/components/ChartSkeleton';
import { DataTable } from '~/components/ui/data-table';
import { FieldError } from '~/components/ui/field';
import { formatPercent, formatWholeOrCentsCurrency } from '~/lib/format';
import { useText } from '~/lib/i18n/useText';
import { economicsReasonText } from '~/lib/prop-calculator/economics';
import { stableJson } from '~/lib/stableJson';

import { BankrollField, BankrollFieldKind } from './BankrollField';
import {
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
const NOT_PRICED_TEXT = 'This budget was not priced.';
const TOO_MANY_BUDGETS_TEXT = `Enter at most ${String(MAX_BUDGETS)} budgets.`;

const CurveChart = dynamic(() => import('./CurveChart'), {
    loading: () => <ChartSkeleton />,
});

export function SpendPayoutCurveCard() {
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

    return (
        <BankrollSection
            headingId="bankroll-spend-payout-curve-heading"
            info="What each budget buys: whole attempts at the plan's attempt cost, priced on the same variant and seed as the cards above, every trial one attempt."
            inputs={
                <BankrollField
                    id="bankroll-curve-budgets"
                    info={`Up to ${String(MAX_BUDGETS)} budgets to compare, in dollars, separated by commas.`}
                    isInvalid={isTooMany}
                    kind={BankrollFieldKind.List}
                    label="Budgets"
                    onChange={setBudgetsText}
                    placeholder="e.g. 5000, 10000, 20000"
                >
                    {isTooMany ? (
                        <FieldError>{TOO_MANY_BUDGETS_TEXT}</FieldError>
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
                        emptyText="Enter budgets to chart what each one buys."
                        isRequested={requestBudgets !== null}
                        skeleton={
                            <>
                                <ChartSkeleton />
                                <CurveTable isLoading rows={[]} />
                            </>
                        }
                        state={worker.state}
                    />
                ) : (
                    <>
                        <CurveChart rows={rows} />
                        <CurveTable isLoading={false} rows={rows} />
                    </>
                )
            }
            title="Spend vs payout"
        />
    );
}

function CurveTable({
    isLoading,
    rows,
}: {
    readonly isLoading: boolean;
    readonly rows: readonly SpendPayoutCurveRow[];
}) {
    const engineText = useText('propEngine');
    return (
        <DataTable
            aria-label="Spend and payout per budget"
            columns={[
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {formatWholeOrCentsCurrency(row.budget)}
                        </span>
                    ),
                    header: 'Budget',
                    id: CurveColumn.Budget,
                    meta: { isRowHeader: true },
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures?.attempts}
                        </span>
                    ),
                    header: 'Attempts',
                    id: CurveColumn.Attempts,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : formatWholeOrCentsCurrency(
                                      row.figures.expectedSpend,
                                  )}
                        </span>
                    ),
                    header: 'Expected spend',
                    id: CurveColumn.ExpectedSpend,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : formatWholeOrCentsCurrency(
                                      row.figures.expectedPayouts,
                                  )}
                        </span>
                    ),
                    header: 'Expected payouts',
                    id: CurveColumn.ExpectedPayouts,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : formatWholeOrCentsCurrency(
                                      row.figures.expectedNet,
                                  )}
                        </span>
                    ),
                    header: 'Expected net',
                    id: CurveColumn.ExpectedNet,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : formatWholeOrCentsCurrency(
                                      row.figures.netP10,
                                  )}
                        </span>
                    ),
                    header: 'Net P10',
                    id: CurveColumn.NetP10,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : formatWholeOrCentsCurrency(
                                      row.figures.netP90,
                                  )}
                        </span>
                    ),
                    header: 'Net P90',
                    id: CurveColumn.NetP90,
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <span className="font-mono">
                            {row.figures === null
                                ? null
                                : lossProbabilityText(row.figures)}
                        </span>
                    ),
                    header: 'P(net < 0)',
                    id: CurveColumn.LossProbability,
                },
            ]}
            data={[...rows]}
            isLoading={isLoading}
            isSortable={false}
            pageSize={null}
            rowId={(row) => String(row.budget)}
            rowMessage={(row) =>
                row.figures === null ? (
                    <span className="text-ink-muted">
                        {row.reason === null
                            ? NOT_PRICED_TEXT
                            : economicsReasonText(engineText, row.reason)}
                    </span>
                ) : undefined
            }
        />
    );
}

function lossProbabilityText(
    figures: NonNullable<SpendPayoutCurveRow['figures']>,
): string {
    return figures.lossProbabilityStandardError === null
        ? formatPercent(figures.lossProbability)
        : `${formatPercent(figures.lossProbability)} (SE ${formatPercent(figures.lossProbabilityStandardError)})`;
}
