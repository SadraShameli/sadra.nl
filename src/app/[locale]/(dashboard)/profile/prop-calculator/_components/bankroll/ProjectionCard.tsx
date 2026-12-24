'use client';

import { lazy, Suspense, useCallback, useMemo } from 'react';

import { PlotPlaceholder } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/charts/PlotPlaceholder';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { ToolsWorkerPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { ToolsResponseKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { DataTable, DataTableKind } from '~/components/ui/data-table';
import { Separator } from '~/components/ui/separator';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { fraction, TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator';
import { type ProjectionMonthEnd } from '~/lib/prop-calculator/economics';
import {
    bankrollPolicyText,
    nothingBoughtText,
    projectionAssumptionsText,
} from '~/lib/prop-calculator/portfolioTimeline';
import { stableJson } from '~/lib/stableJson';

import { BankrollField, BankrollFieldKind } from './BankrollField';
import {
    bankrollCycleDescription,
    bankrollCycleFigures,
    bankrollCycleInput,
    bankrollProjectionRequest,
    type BankrollProjectionSummary,
    bankrollProjectionSummary,
} from './bankrollModel';
import {
    BankrollRunStatus,
    isAwaitingRequestedResult,
} from './BankrollRunStatus';
import { BankrollSection } from './BankrollSection';
import { growthStatItems, readyValue } from './bankrollStatItems';
import {
    type BankrollViewState,
    parseBankrollDollarsField,
    parseBankrollMultipleField,
    parseBankrollNonNegativeIntField,
    parseBankrollPositiveIntField,
    parseBankrollReinvestFractionField,
} from './bankrollUrlState';
import { PurchaseOutlookNote } from './PurchaseOutlookNote';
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

interface ProjectionCardProperties {
    onChange: (patch: Partial<BankrollViewState>) => void;
    state: BankrollViewState;
}

const MonthEndChart = lazy(() => import('./MonthEndChart'));

export function ProjectionCard({ onChange, state }: ProjectionCardProperties) {
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const engineText = useText('propEngine');
    const { format } = toolText;
    const { t } = useText('propToolPages.bankroll.projection');
    const { t: cycleText } = useText('propToolPages.bankroll.cycle');
    const { variant } = useBankrollVariant();

    const policy = useMemo(
        () =>
            state.start === null || state.horizonDays === null
                ? null
                : {
                      capacity: state.capacity,
                      horizonDays: state.horizonDays,
                      monthlyBudget: state.monthlyBudget,
                      payoutLagDays: state.payoutLagDays ?? 0,
                      reinvestFraction: state.reinvestFraction ?? fraction(0),
                      roundBudget: state.roundBudget,
                      start: state.start,
                  },
        [
            state.capacity,
            state.horizonDays,
            state.monthlyBudget,
            state.payoutLagDays,
            state.reinvestFraction,
            state.roundBudget,
            state.start,
        ],
    );
    const requestKey = policy === null ? null : stableJson({ policy, variant });

    const buildRequest = useCallback(
        (runId: number) =>
            policy === null
                ? null
                : bankrollProjectionRequest(variant, policy, runId),
        [policy, variant],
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
    const cycle = bankrollCycleInput(state.cycleMultiple, state.cycleDays);
    const illustration =
        projection === null ||
        cycle === null ||
        state.start === null ||
        state.horizonDays === null
            ? null
            : bankrollCycleFigures(state.start, state.horizonDays, [cycle])[0];

    return (
        <BankrollSection
            headingId="bankroll-projection-heading"
            info={t('info')}
            inputs={
                <>
                    <BankrollField
                        id="bankroll-start"
                        info={t('startInfo')}
                        initial={state.start}
                        label={t('start')}
                        onChange={(raw) =>
                            onChange({ start: parseBankrollDollarsField(raw) })
                        }
                    />
                    <BankrollField
                        id="bankroll-horizon"
                        info={t('horizonInfo')}
                        initial={state.horizonDays}
                        kind={BankrollFieldKind.Integer}
                        label={t('horizon')}
                        onChange={(raw) =>
                            onChange({
                                horizonDays: parseBankrollPositiveIntField(raw),
                            })
                        }
                    />
                    <BankrollField
                        id="bankroll-reinvest"
                        info={t('reinvestInfo')}
                        initial={state.reinvestFraction}
                        label={t('reinvest')}
                        onChange={(raw) =>
                            onChange({
                                reinvestFraction:
                                    parseBankrollReinvestFractionField(raw),
                            })
                        }
                    />
                    <BankrollField
                        id="bankroll-monthly-budget"
                        info={t('monthlyBudgetInfo')}
                        initial={state.monthlyBudget}
                        label={t('monthlyBudget')}
                        onChange={(raw) =>
                            onChange({
                                monthlyBudget: parseBankrollDollarsField(raw),
                            })
                        }
                    />
                    <BankrollField
                        id="bankroll-round-budget"
                        info={t('roundBudgetInfo')}
                        initial={state.roundBudget}
                        label={t('roundBudget')}
                        onChange={(raw) =>
                            onChange({
                                roundBudget: parseBankrollDollarsField(raw),
                            })
                        }
                    />
                    <BankrollField
                        id="bankroll-capacity"
                        info={t('capacityInfo')}
                        initial={state.capacity}
                        kind={BankrollFieldKind.Integer}
                        label={t('capacity')}
                        onChange={(raw) =>
                            onChange({
                                capacity: parseBankrollPositiveIntField(raw),
                            })
                        }
                    />
                    <BankrollField
                        id="bankroll-payout-lag"
                        info={t('payoutLagInfo')}
                        initial={state.payoutLagDays}
                        kind={BankrollFieldKind.Integer}
                        label={t('payoutLag')}
                        onChange={(raw) =>
                            onChange({
                                payoutLagDays:
                                    parseBankrollNonNegativeIntField(raw),
                            })
                        }
                    />
                    <Separator />
                    <PanelSubheading info={cycleText('info')}>
                        {cycleText('heading')}
                    </PanelSubheading>
                    <BankrollField
                        id="bankroll-cycle-multiple"
                        info={cycleText('multipleInfo')}
                        initial={state.cycleMultiple}
                        label={cycleText('multiple')}
                        onChange={(raw) =>
                            onChange({
                                cycleMultiple: parseBankrollMultipleField(raw),
                            })
                        }
                    />
                    <BankrollField
                        id="bankroll-cycle-days"
                        info={cycleText('daysInfo')}
                        initial={state.cycleDays}
                        kind={BankrollFieldKind.Integer}
                        label={cycleText('days')}
                        onChange={(raw) =>
                            onChange({
                                cycleDays: parseBankrollPositiveIntField(raw),
                            })
                        }
                    />
                </>
            }
            isComputing={isAwaitingRequestedResult(
                requestKey !== null,
                worker.state,
            )}
            results={
                projection === null ? (
                    <BankrollRunStatus
                        emptyText={t('empty')}
                        isRequested={requestKey !== null}
                        skeleton={
                            <>
                                <StatStrip
                                    isLoading
                                    items={projectionItems(toolText, null)}
                                />
                                <p className="text-xs">
                                    <SkeletonText className="w-full" />
                                </p>
                                <p className="text-xs">
                                    <SkeletonText className="w-full" />
                                </p>
                                <MonthEndBands
                                    monthCount={Math.ceil(
                                        (state.horizonDays ?? 0) /
                                            TRADING_DAYS_PER_MONTH,
                                    )}
                                    monthEnds={null}
                                />
                            </>
                        }
                        state={worker.state}
                    />
                ) : (
                    <>
                        {isNothingBought ? null : (
                            <StatStrip
                                items={projectionItems(
                                    toolText,
                                    bankrollProjectionSummary(
                                        projection.result,
                                    ),
                                )}
                            />
                        )}
                        <p className="text-xs text-muted-foreground">
                            {projectionAssumptionsText(
                                engineText,
                                projection.result.assumptions,
                            )}
                        </p>
                        <PurchaseOutlookNote
                            policy={projection.result.buyingPolicy}
                        />
                        <p className="text-xs text-muted-foreground">
                            {bankrollPolicyText(
                                engineText,
                                projection.result.buyingPolicy,
                            )}
                        </p>
                        {isNothingBought ? null : (
                            <>
                                <MonthEndBands
                                    monthEnds={projection.monthEnds}
                                />
                                {illustration === undefined ||
                                illustration === null ? null : (
                                    <p className="text-xs text-muted-foreground">
                                        {cycleText.rich('illustration', {
                                            cycle: bankrollCycleDescription(
                                                toolText,
                                                illustration,
                                            ),
                                            figure: () =>
                                                illustration.quantity.value ===
                                                null ? (
                                                    <MissingValue
                                                        key="figure"
                                                        reason={toolsText.t(
                                                            'missingReason.lossOutcome',
                                                        )}
                                                    />
                                                ) : (
                                                    format.wholeOrCentsCurrency(
                                                        illustration.quantity
                                                            .value,
                                                    )
                                                ),
                                        })}
                                    </p>
                                )}
                            </>
                        )}
                    </>
                )
            }
            title={t('title')}
        />
    );
}

function MonthEndBands({
    monthCount,
    monthEnds,
}: {
    monthCount?: number;
    monthEnds: null | readonly ProjectionMonthEnd[];
}) {
    const { format, t } = useText('propToolPages.bankroll.projection');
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
                <Suspense fallback={placeholder}>
                    <MonthEndChart monthEnds={monthEnds} />
                </Suspense>
            )}
            <DataTable
                aria-label={t('monthEndTable')}
                columns={[
                    {
                        cell: ({ row }) =>
                            t('monthDay', {
                                day: String(row.original.day),
                                month: String(row.original.month),
                            }),
                        header: t('month'),
                        id: ProjectionCardColumn.Month,
                        meta: { isRowHeader: true },
                    },
                    {
                        cell: ({ row }) => (
                            <span className="font-mono">
                                {format.wholeOrCentsCurrency(
                                    row.original.cashP10,
                                )}
                            </span>
                        ),
                        header: t('bankrollP10'),
                        id: ProjectionCardColumn.BankrollP10,
                    },
                    {
                        cell: ({ row }) => (
                            <span className="font-mono">
                                {format.wholeOrCentsCurrency(
                                    row.original.cashP50,
                                )}
                            </span>
                        ),
                        header: t('bankrollP50'),
                        id: ProjectionCardColumn.BankrollP50,
                    },
                    {
                        cell: ({ row }) => (
                            <span className="font-mono">
                                {format.wholeOrCentsCurrency(
                                    row.original.cashP90,
                                )}
                            </span>
                        ),
                        header: t('bankrollP90'),
                        id: ProjectionCardColumn.BankrollP90,
                    },
                    {
                        cell: ({ row }) => (
                            <span className="font-mono">
                                {format.wholeOrCentsCurrency(
                                    row.original.payoutsP50,
                                )}
                            </span>
                        ),
                        header: t('payoutsP50'),
                        id: ProjectionCardColumn.PayoutsP50,
                    },
                    {
                        cell: ({ row }) => (
                            <span className="font-mono">
                                {format.wholeOrCentsCurrency(
                                    row.original.spendP50,
                                )}
                            </span>
                        ),
                        header: t('spendP50'),
                        id: ProjectionCardColumn.SpendP50,
                    },
                ]}
                data={[...(monthEnds ?? [])]}
                isLoading={monthEnds === null}
                kind={DataTableKind.Sequence}
                rowId={(row) => String(row.month)}
                skeletonRows={monthCount}
            />
        </div>
    );
}

function projectionItems(
    text: ToolPagesText,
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
            label: t('bankroll.projection.finalNetNegative'),
            value: readyValue(summary, (ready) =>
                format.simulatedShare(ready.pFinalNetNegative, ready.trials),
            ),
        },
        {
            id: 'cards-bought',
            label: t('bankroll.projection.cardsBought'),
            value: readyValue(summary, (ready) =>
                format.fixed(ready.cardsBoughtMedian, 1),
            ),
        },
        ...growthStatItems(text, summary),
    ];
}
