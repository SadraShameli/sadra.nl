'use client';

import { lazy, Suspense, useCallback } from 'react';

import { PlotPlaceholder } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/charts/PlotPlaceholder';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import {
    DataTable,
    DataTableCardPriority,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { FieldRow } from '~/components/ui/field';
import { useText } from '~/lib/i18n/useText';
import { type ProjectionMonthEnd } from '~/lib/prop-calculator/economics';
import {
    bankrollPolicyText,
    nothingBoughtText,
    projectionAssumptionsText,
} from '~/lib/prop-calculator/portfolioTimeline';
import { stableJson } from '~/lib/stableJson';

import { BankrollField } from './BankrollField';
import { BankrollNumberId, SHARED_FIELDS } from './bankrollFields';
import {
    bankrollCycleFigures,
    bankrollCycleInput,
    bankrollProjectionFields,
    bankrollProjectionRequest,
    type BankrollProjectionSummary,
    bankrollProjectionSummary,
} from './bankrollModel';
import {
    BankrollRunStatus,
    isAwaitingRequestedResult,
} from './BankrollRunStatus';
import { BankrollSection } from './BankrollSection';
import {
    growthStatItems,
    ownGrowthItem,
    readyValue,
} from './bankrollStatItems';
import { FoldedFields } from './FoldedFields';
import { PurchaseOutlookNote } from './PurchaseOutlookNote';
import { type BankrollFields } from './useBankrollFields';
import { useBankrollVariant } from './useBankrollVariant';
import { useToolsRequest } from './useToolsRequest';

enum ProjectionCardColumn {
    BankrollP10 = 'bankroll-p10',
    BankrollP50 = 'bankroll-p50',
    BankrollP90 = 'bankroll-p90',
    Month = 'month',
    PayoutsP50 = 'payouts-p50',
    SpendP50 = 'spend-p50',
}

const MonthEndChart = lazy(() => import('./MonthEndChart'));

const CYCLE_FIELDS = [
    BankrollNumberId.CycleMultipleA,
    BankrollNumberId.CycleDaysA,
] as const;

export function ProjectionCard({
    fields,
}: {
    readonly fields: BankrollFields;
}) {
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const engineText = useText('propEngine');
    const { t } = useText('propToolPages.bankroll.projection');
    const { t: cycleText } = useText('propToolPages.bankroll.cycle');
    const { variant } = useBankrollVariant();
    const { bankroll, cycleDaysA, cycleMultipleA, horizonDays } = fields.values;
    const policy = bankrollProjectionFields(fields.values);
    const requestKey = policy === null ? null : stableJson({ policy, variant });

    const { values } = fields;
    const buildRequest = useCallback(
        (runId: number) => {
            const current = bankrollProjectionFields(values);
            return current === null
                ? null
                : bankrollProjectionRequest(variant, current, runId);
        },
        [values, variant],
    );
    const worker = useToolsRequest(requestKey, buildRequest);

    const projection =
        worker.state.phase === ToolsWorkerPhase.Succeeded &&
        worker.state.result.kind === ToolsResponseKind.Projection
            ? worker.state.result
            : null;

    const isNothingBought =
        projection !== null &&
        nothingBoughtText(engineText, projection.result.buyingPolicy) !== null;
    const cycle = bankrollCycleInput(cycleMultipleA, cycleDaysA);
    const illustration =
        projection === null ||
        cycle === null ||
        bankroll === null ||
        horizonDays === null
            ? undefined
            : bankrollCycleFigures(bankroll, horizonDays, [cycle])[0];
    const isRequested = requestKey !== null;

    return (
        <BankrollSection
            headingId="bankroll-projection-heading"
            info={
                <>
                    <p>{t('info')}</p>
                    {projection !== null && (
                        <>
                            <p>
                                {projectionAssumptionsText(
                                    engineText,
                                    projection.result.assumptions,
                                )}
                            </p>
                            <p>
                                {bankrollPolicyText(
                                    engineText,
                                    projection.result.buyingPolicy,
                                )}
                            </p>
                        </>
                    )}
                </>
            }
            isComputing={isAwaitingRequestedResult(isRequested, worker.state)}
            title={t('title')}
        >
            {projection === null ? (
                <BankrollRunStatus
                    emptyText={t('empty')}
                    isRefused={fields.hasRefused(SHARED_FIELDS)}
                    isRequested={isRequested}
                    skeleton={
                        <>
                            <StatStrip
                                isLoading
                                items={projectionItems(
                                    toolText,
                                    horizonDays,
                                    null,
                                )}
                            />
                            <MonthEndBands
                                bankroll={bankroll}
                                monthEnds={null}
                            />
                        </>
                    }
                    state={worker.state}
                />
            ) : (
                <>
                    <PurchaseOutlookNote
                        policy={projection.result.buyingPolicy}
                    />
                    {isNothingBought ? null : (
                        <>
                            <StatStrip
                                items={[
                                    ...projectionItems(
                                        toolText,
                                        horizonDays,
                                        bankrollProjectionSummary(
                                            projection.result,
                                        ),
                                    ),
                                    ...(illustration === undefined
                                        ? []
                                        : [
                                              ownGrowthItem(
                                                  toolText,
                                                  illustration,
                                                  toolsText.t(
                                                      'missingReason.lossOutcome',
                                                  ),
                                              ),
                                          ]),
                                ]}
                            />
                            <MonthEndBands
                                bankroll={bankroll}
                                monthEnds={projection.monthEnds}
                            />
                        </>
                    )}
                </>
            )}
            <FoldedFields
                isInitiallyOpen={CYCLE_FIELDS.some(
                    (id) => fields.texts[id] !== '',
                )}
                label={cycleText('heading')}
            >
                <FieldRow columns={4} isPairedOnPhone>
                    {CYCLE_FIELDS.map((id) => (
                        <BankrollField fields={fields} id={id} key={id} />
                    ))}
                </FieldRow>
            </FoldedFields>
        </BankrollSection>
    );
}

function MonthEndBands({
    bankroll,
    monthEnds,
}: {
    bankroll: null | number;
    monthEnds: null | readonly ProjectionMonthEnd[];
}) {
    const { t } = useText('propToolPages.bankroll.projection');
    const chartText = useText('propToolPages.chart');
    if (monthEnds?.length === 0) return null;
    const placeholder = (
        <PlotPlaceholder xAxisLabel={chartText.t('axis.months')} />
    );
    return (
        <div className="flex flex-col gap-3">
            <PanelSubheading>{t('monthEnds')}</PanelSubheading>
            {monthEnds === null ? (
                placeholder
            ) : (
                <>
                    <Suspense fallback={placeholder}>
                        <MonthEndChart
                            bankroll={bankroll ?? 0}
                            monthEnds={monthEnds}
                        />
                    </Suspense>
                    <FoldedFields label={t('showTable')}>
                        <p className="m-0 pb-3 text-sm text-ink-muted md:hidden">
                            {t('tableNote')}
                        </p>
                        <MonthEndTable monthEnds={monthEnds} />
                    </FoldedFields>
                </>
            )}
        </div>
    );
}

function MonthEndTable({
    monthEnds,
}: {
    readonly monthEnds: readonly ProjectionMonthEnd[];
}) {
    const { format, t } = useText('propToolPages.bankroll.projection');
    return (
        <DataTable
            aria-label={t('monthEndTable')}
            className="max-md:*:data-[slot=data-table-frame]:-mx-(--card-gutter) max-md:*:data-[slot=data-table-frame]:rounded-none max-md:*:data-[slot=data-table-frame]:border-x-0"
            columns={[
                {
                    cell: ({ row }) => (
                        <span className="flex justify-between gap-4">
                            {t('monthDay', {
                                day: String(row.original.day),
                                month: String(row.original.month),
                            })}
                            <span className="hidden font-normal tabular-nums table-cards:inline">
                                {format.currency(row.original.cashP50)}
                            </span>
                        </span>
                    ),
                    header: t('month'),
                    id: ProjectionCardColumn.Month,
                    meta: { isRowHeader: true },
                },
                {
                    cell: ({ row }) => format.currency(row.original.cashP10),
                    header: t('bankrollP10'),
                    id: ProjectionCardColumn.BankrollP10,
                    meta: {
                        cardPriority: DataTableCardPriority.Detail,
                        kind: DataTableColumnKind.Number,
                    },
                },
                {
                    cell: ({ row }) => format.currency(row.original.cashP50),
                    header: t('bankrollP50'),
                    id: ProjectionCardColumn.BankrollP50,
                    meta: {
                        isHiddenInCards: true,
                        kind: DataTableColumnKind.Number,
                    },
                },
                {
                    cell: ({ row }) => format.currency(row.original.cashP90),
                    header: t('bankrollP90'),
                    id: ProjectionCardColumn.BankrollP90,
                    meta: {
                        cardPriority: DataTableCardPriority.Detail,
                        kind: DataTableColumnKind.Number,
                    },
                },
                {
                    cell: ({ row }) => format.currency(row.original.payoutsP50),
                    header: t('payoutsP50'),
                    id: ProjectionCardColumn.PayoutsP50,
                    meta: {
                        cardPriority: DataTableCardPriority.Detail,
                        kind: DataTableColumnKind.Number,
                    },
                },
                {
                    cell: ({ row }) => format.currency(row.original.spendP50),
                    header: t('spendP50'),
                    id: ProjectionCardColumn.SpendP50,
                    meta: {
                        cardPriority: DataTableCardPriority.Detail,
                        kind: DataTableColumnKind.Number,
                    },
                },
            ]}
            data={[...monthEnds]}
            kind={DataTableKind.Sequence}
            rowId={(row) => String(row.month)}
        />
    );
}

function projectionItems(
    text: ToolPagesText,
    horizonDays: null | number,
    summary: BankrollProjectionSummary | null,
): readonly StatStripItem[] {
    const { format, t } = text;
    return [
        {
            id: 'path-ruin',
            label: t('bankroll.projection.pathRuin'),
            value: readyValue(summary, (ready) =>
                format.simulatedShare(ready.pathRuin, ready.trials),
            ),
        },
        {
            id: 'final-net-negative',
            label: t('bankroll.projection.finalNetNegative', {
                days: format.count(horizonDays ?? 0),
            }),
            value: readyValue(summary, (ready) =>
                format.simulatedShare(ready.pFinalNetNegative, ready.trials),
            ),
        },
        {
            id: 'cards-bought',
            label: t('bankroll.projection.cardsBought'),
            value: readyValue(summary, (ready) =>
                format.number(ready.cardsBoughtMedian, 1),
            ),
        },
        ...growthStatItems(text, summary),
    ];
}
