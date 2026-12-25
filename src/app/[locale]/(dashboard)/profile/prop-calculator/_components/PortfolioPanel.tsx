'use client';

import { LayoutGrid, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { MissingValue } from '~/components/MissingValue';
import {
    editRowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useErrorText, useText } from '~/lib/i18n/useText';
import {
    annualisedRoiOnCost,
    type InstrumentSymbol,
    type Plan,
    type PlanOptIns,
    type Roi,
    RoiBasis,
    type SimInputs,
    type SimOutputs,
    type TradingFirm,
    withPlanOptIns,
} from '~/lib/prop-calculator';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';

import { ComputationId } from './ComputationId';
import { toCouponDiscounts } from './couponDiscounts';
import { panelDescription } from './kpiDescriptions';
import { portfolioCacheKey } from './portfolioCacheKey';
import {
    hasCouponDiscount,
    PortfolioEntryDialog,
} from './PortfolioEntryDialog';
import { outputAt, runSimulation } from './runSimulation';
import { measuredPassDays } from './simOutputColumns';
import { partitionBySizing, type SizingRefusal } from './simulationFailure';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import { type ToolsText } from './ToolsText';
import { type PortfolioEntry } from './types';
import { useDebouncedComputation } from './useDebouncedSimulation';
import { ValueOrMissing } from './ValueOrMissing';

export interface SimmedEntry {
    entry: PortfolioEntry;
    out: SimOutputs;
}

interface PortfolioEntryEdit {
    entry: PortfolioEntry;
    isNew: boolean;
}

interface PortfolioPanelProperties {
    baseInputs: Omit<SimInputs, 'plan'>;
    currentFirm: TradingFirm;
    currentPlan: Plan;
    firms: readonly TradingFirm[];
    onPortfolioChange: (entries: PortfolioEntry[]) => void;
    planOptIns: PlanOptIns;
    portfolio: PortfolioEntry[];
}

interface PortfolioTableRow {
    entry: PortfolioEntry;
    firm: TradingFirm;
    isAwaitingResult: boolean;
    plan: Plan;
    sim: SimmedEntry | undefined;
}

interface SimulatableEntry {
    entry: PortfolioEntry;
    plan: Plan;
}

const DEBOUNCE_MS = 600;
const EMPTY_SIMMED: SimmedEntry[] = [];
const NO_AWAITED_IDS: ReadonlySet<string> = new Set();

export default function PortfolioPanel({
    baseInputs,
    currentFirm,
    currentPlan,
    firms,
    onPortfolioChange,
    planOptIns,
    portfolio,
}: PortfolioPanelProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const writeError = useErrorText();
    const pagesText = useText('propToolPages');
    const engineText = useText('propEngine');
    const key = portfolioCacheKey(baseInputs, portfolio, planOptIns);
    const sizing = partitionBySizing(portfolio, (entry) => ({
        ...baseInputs,
        ...entryPositionSizing(baseInputs, entry),
    }));
    const simulatable = simulatableEntries(firms, sizing.accepted);
    const computation = useDebouncedComputation(
        ComputationId.Planner,
        key,
        DEBOUNCE_MS,
        (signal) => {
            if (simulatable.length === 0) return EMPTY_SIMMED;
            return runSimulation(
                signal,
                'batch',
                simulatable.map(({ entry, plan }) =>
                    packInputs({
                        ...baseInputs,
                        copyAccounts: entry.count,
                        discounts: toCouponDiscounts(entry),
                        ...entryPositionSizing(baseInputs, entry),
                        plan: withPlanOptIns(plan, planOptIns),
                    }),
                ),
                (outputs) =>
                    simulatable.map(({ entry }, index) => ({
                        entry,
                        out: outputAt(outputs, index),
                    })),
            );
        },
        EMPTY_SIMMED,
    );
    const isPending = portfolio.length > 0 && computation.pending;
    const simmed = portfolio.length === 0 ? EMPTY_SIMMED : computation.result;
    const awaitedIds =
        computation.error === null
            ? new Set(simulatable.map(({ entry }) => entry.id))
            : NO_AWAITED_IDS;

    const totals = useMemo(() => {
        if (simmed.length === 0) return null;
        const monthlyNet = simmed.reduce(
            (s, { out }) => s + out.expectedMonthlyNet,
            0,
        );
        const totalCost = simmed.reduce(
            (s, { out }) => s + out.expectedTotalCost,
            0,
        );
        const totalFunding = simmed.reduce(
            (s, { entry, out }) => s + out.accountSize * entry.count,
            0,
        );
        const totalAccounts = simmed.reduce(
            (s, { entry }) => s + entry.count,
            0,
        );
        const roi = annualisedRoiOnCost(monthlyNet, totalCost);
        return { monthlyNet, roi, totalAccounts, totalCost, totalFunding };
    }, [simmed]);

    const [editing, setEditing] = useState<null | PortfolioEntryEdit>(null);

    function saveEntry({ entry, isNew }: PortfolioEntryEdit) {
        onPortfolioChange(
            isNew
                ? [...portfolio, entry]
                : portfolio.map((current) =>
                      current.id === entry.id ? entry : current,
                  ),
        );
    }

    function removeEntry(id: string) {
        onPortfolioChange(portfolio.filter((entry) => entry.id !== id));
    }

    const addButton = (
        <Button
            onClick={() =>
                setEditing({
                    entry: {
                        activationDiscountPercent: 0,
                        count: 1,
                        evalDiscountPercent: 0,
                        firmId: currentFirm.id,
                        id: crypto.randomUUID(),
                        instrument: null,
                        linkActivationDiscount: false,
                        monthlySubscriptionDiscountPercent: 0,
                        planId: currentPlan.id,
                        resetDiscountPercent: 0,
                        stopPoints: null,
                    },
                    isNew: true,
                })
            }
            size="sm"
            type="button"
        >
            <Plus />
            {t('portfolio.add')}
        </Button>
    );

    return (
        <ToolPanel
            actions={
                <>
                    {portfolio.length > 0 && (
                        <ConfirmDialog
                            confirmLabel={t('portfolio.clearAll')}
                            description={t('portfolio.clearDescription')}
                            onConfirm={() => onPortfolioChange([])}
                            title={t('portfolio.clearTitle', {
                                count: portfolio.length,
                            })}
                        >
                            <Button
                                aria-label={t('portfolio.clearAll')}
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                <Trash2 className="md:hidden" />
                                <span className="max-md:hidden">
                                    {t('portfolio.clearAll')}
                                </span>
                            </Button>
                        </ConfirmDialog>
                    )}
                    {portfolio.length > 0 && addButton}
                </>
            }
            className="app-prop-calculator__portfolio"
            info={panelDescription(pagesText, 'portfolio')}
            isComputing={isPending}
            title={t('portfolio.title')}
            titleAs="h3"
        >
            {portfolio.length === 0 ? (
                <EmptyState
                    action={addButton}
                    description={t('portfolio.emptyDescription')}
                    icon={LayoutGrid}
                    title={t('portfolio.emptyTitle')}
                />
            ) : (
                <>
                    {sizing.refused.map((refusal) => (
                        <SimulationFailureNotice
                            key={refusal.item.id}
                            message={describeRefusedEntry(
                                toolsText,
                                firms,
                                refusal,
                                writeError(refusal.issue),
                            )}
                        />
                    ))}
                    <SimulationFailureNotice message={computation.error} />
                    {totals === null && !isPending ? null : (
                        <StatStrip
                            isLoading={totals === null}
                            items={[
                                {
                                    id: 'combined-monthly-net',
                                    info: (
                                        <p>
                                            {t(
                                                'portfolio.combinedMonthlyNetInfo',
                                            )}
                                        </p>
                                    ),
                                    label: t('portfolio.combinedMonthlyNet'),
                                    value:
                                        totals === null
                                            ? null
                                            : format.currency(
                                                  totals.monthlyNet,
                                              ),
                                },
                                {
                                    id: 'total-funding',
                                    info: (
                                        <p>{t('portfolio.totalFundingInfo')}</p>
                                    ),
                                    label: t('portfolio.totalFunding'),
                                    value:
                                        totals === null
                                            ? null
                                            : format.currency(
                                                  totals.totalFunding,
                                              ),
                                },
                                {
                                    id: 'total-eval-cost',
                                    info: (
                                        <p>
                                            {t('portfolio.totalEvalCostInfo')}
                                        </p>
                                    ),
                                    label: t('portfolio.totalEvalCost'),
                                    value:
                                        totals === null
                                            ? null
                                            : format.currency(totals.totalCost),
                                },
                                {
                                    id: 'total-accounts',
                                    info: (
                                        <p>
                                            {t('portfolio.totalAccountsInfo')}
                                        </p>
                                    ),
                                    label: t('portfolio.totalAccounts'),
                                    value:
                                        totals === null
                                            ? null
                                            : format.count(
                                                  totals.totalAccounts,
                                              ),
                                },
                                portfolioRoiItem(
                                    toolsText,
                                    engineText,
                                    totals?.roi ?? null,
                                ),
                            ]}
                        />
                    )}
                    <PortfolioTable
                        awaitedIds={awaitedIds}
                        firms={firms}
                        globalInstrument={baseInputs.instrument ?? null}
                        globalStopPoints={baseInputs.stopPoints ?? null}
                        onEdit={(entry) => setEditing({ entry, isNew: false })}
                        onRemove={removeEntry}
                        portfolio={portfolio}
                        simmed={simmed}
                    />
                </>
            )}
            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setEditing(null);
                }}
                open={editing !== null}
            >
                {editing !== null && (
                    <PortfolioEntryDialog
                        firms={firms}
                        globalStopPoints={baseInputs.stopPoints ?? null}
                        initial={editing.entry}
                        key={editing.entry.id}
                        onCancel={() => setEditing(null)}
                        onSubmit={(entry) => {
                            saveEntry({ entry, isNew: editing.isNew });
                            setEditing(null);
                        }}
                        submitLabel={t(
                            editing.isNew
                                ? 'portfolio.addSubmit'
                                : 'portfolio.save',
                        )}
                        title={t(
                            editing.isNew
                                ? 'portfolio.addTitle'
                                : 'portfolio.editTitle',
                        )}
                    />
                )}
            </Dialog>
        </ToolPanel>
    );
}

export function portfolioRoiItem(
    { format, t }: ToolsText,
    engineText: EngineText,
    roi: null | Roi,
): StatStripItem {
    return {
        id: 'portfolio-roi',
        info: <p>{t('portfolio.roiInfo')}</p>,
        isLoading: roi === null,
        label: engineText.t(
            `core.roiBasis.${roi?.basis ?? RoiBasis.AnnualisedOnCost}`,
        ),
        value:
            roi === null ? null : (
                <ValueOrMissing
                    reason={t('missingReason.noCostRoi')}
                    value={format.optionalPercent(roi.value)}
                />
            ),
    };
}

function ComputedCell({
    children,
    row: { isAwaitingResult, sim },
}: {
    children: (out: SimOutputs) => React.ReactNode;
    row: PortfolioTableRow;
}) {
    const { t } = useText('propTools');
    if (!sim) {
        return isAwaitingResult ? (
            <SkeletonText className="w-12" />
        ) : (
            <MissingValue reason={t('portfolio.notSimulated')} />
        );
    }
    return children(sim.out);
}

function describePositionSizing(
    { format, t }: ToolsText,
    entry: PortfolioEntry,
    globalInstrument: InstrumentSymbol | null,
    globalStopPoints: null | number,
): string {
    const instrument = entry.instrument ?? globalInstrument;
    if (instrument === null) return t('portfolio.noContractLimit');
    const stopPoints = entry.stopPoints ?? globalStopPoints;
    const sizing =
        stopPoints === null
            ? instrument
            : t('portfolio.sizingStop', {
                  instrument,
                  stop: format.exact(stopPoints),
              });
    return entry.instrument === null
        ? t('portfolio.sizingGlobal', { sizing })
        : sizing;
}

function describeRefusedEntry(
    { format, t }: ToolsText,
    firms: readonly TradingFirm[],
    { item }: SizingRefusal<PortfolioEntry>,
    issue: string,
): string {
    const firm = firms.find((f) => f.id === item.firmId);
    const plan = firm?.findPlan(item.planId);
    const label = format.planName(
        [firm?.displayName, plan?.label]
            .filter((part) => part !== undefined)
            .join(' '),
    );
    return t('portfolio.refused', { issue, label });
}

function entryPositionSizing(
    baseInputs: Omit<SimInputs, 'plan'>,
    entry: PortfolioEntry,
): Pick<SimInputs, 'instrument' | 'stopPoints'> {
    return {
        instrument: entry.instrument ?? baseInputs.instrument,
        stopPoints: entry.stopPoints ?? baseInputs.stopPoints,
    };
}

function PortfolioTable({
    awaitedIds,
    firms,
    globalInstrument,
    globalStopPoints,
    onEdit,
    onRemove,
    portfolio,
    simmed,
}: {
    awaitedIds: ReadonlySet<string>;
    firms: readonly TradingFirm[];
    globalInstrument: InstrumentSymbol | null;
    globalStopPoints: null | number;
    onEdit: (entry: PortfolioEntry) => void;
    onRemove: (id: string) => void;
    portfolio: PortfolioEntry[];
    simmed: SimmedEntry[];
}) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const rows: PortfolioTableRow[] = useMemo(
        () =>
            portfolio
                .map((entry) => {
                    const firm =
                        firms.find((f) => f.id === entry.firmId) ?? firms[0];
                    if (!firm) return null;
                    const plan = firm.findPlan(entry.planId) ?? firm.plans[0];
                    if (!plan) return null;
                    const sim = simmed.find((s) => s.entry.id === entry.id);
                    return {
                        entry,
                        firm,
                        isAwaitingResult: awaitedIds.has(entry.id),
                        plan,
                        sim,
                    };
                })
                .filter((r): r is PortfolioTableRow => r !== null),
        [awaitedIds, portfolio, firms, simmed],
    );

    const columns = useMemo<DataTableColumn<PortfolioTableRow>[]>(
        () => [
            {
                accessorFn: ({ firm, plan }) =>
                    `${firm.displayName} ${format.planName(plan.label)}`,
                cell: ({ row: { original: row } }) => (
                    <span className="flex min-w-0 flex-col whitespace-normal">
                        <span>{row.firm.displayName}</span>
                        <span className="text-xs font-normal text-ink-muted">
                            {[
                                format.planName(row.plan.label),
                                hasCouponDiscount(row.entry)
                                    ? t('portfolio.coupon')
                                    : null,
                                describePositionSizing(
                                    toolsText,
                                    row.entry,
                                    globalInstrument,
                                    globalStopPoints,
                                ),
                            ]
                                .filter((part) => part !== null)
                                .join(', ')}
                        </span>
                    </span>
                ),
                header: t('column.firm'),
                id: 'firm',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: ({ sim }) => sim?.out.expectedMonthlyNet,
                cell: ({ row }) => (
                    <ComputedCell row={row.original}>
                        {(out) => (
                            <span className="flex flex-col">
                                <span>
                                    {format.currency(out.expectedMonthlyNet)}
                                </span>
                                {row.original.entry.count > 1 && (
                                    <span className="text-xs text-ink-muted">
                                        {t('portfolio.netEach', {
                                            amount: format.currency(
                                                out.expectedMonthlyNet /
                                                    row.original.entry.count,
                                            ),
                                        })}
                                    </span>
                                )}
                            </span>
                        )}
                    </ComputedCell>
                ),
                header: t('portfolio.netPerMonth'),
                id: 'combined',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: ({ entry }) => entry.count,
                cell: ({ row: { original: row } }) =>
                    t('portfolio.accountsOf', {
                        count: format.count(row.entry.count),
                        max: format.count(row.firm.maxFundedAccounts(row.plan)),
                    }),
                header: t('column.accounts'),
                id: 'accounts',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: ({ entry, sim }) =>
                    sim && sim.out.expectedTotalCost / entry.count,
                cell: ({ row }) => (
                    <ComputedCell row={row.original}>
                        {(out) =>
                            format.currency(
                                out.expectedTotalCost /
                                    row.original.entry.count,
                            )
                        }
                    </ComputedCell>
                ),
                header: t('portfolio.costPerAccount'),
                id: 'cost',
                meta: {
                    cardPriority: DataTableCardPriority.Detail,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: ({ plan, sim }) =>
                    plan.isInstantFunded
                        ? undefined
                        : sim?.out.evalPassProbability,
                cell: ({ row }) => (
                    <ComputedCell row={row.original}>
                        {(out) =>
                            row.original.plan.isInstantFunded ? (
                                <span className="text-ink-muted">
                                    {t('portfolio.noEval')}
                                </span>
                            ) : (
                                shareOfTrialsText(
                                    format,
                                    out,
                                    out.evalPassProbability,
                                )
                            )
                        }
                    </ComputedCell>
                ),
                header: t('portfolio.passed'),
                id: 'evalPass',
                meta: {
                    cardPriority: DataTableCardPriority.Detail,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: ({ sim }) => sim?.out.fundedSurvivalProbability,
                cell: ({ row }) => (
                    <ComputedCell row={row.original}>
                        {(out) =>
                            shareOfTrialsText(
                                format,
                                out,
                                out.fundedSurvivalProbability,
                            )
                        }
                    </ComputedCell>
                ),
                header: t('portfolio.fundedSurvival'),
                id: 'fundedSurvive',
                meta: {
                    cardPriority: DataTableCardPriority.Detail,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: ({ sim }) => sim && measuredPassDays(sim.out),
                cell: ({ row }) => (
                    <ComputedCell row={row.original}>
                        {(out) => (
                            <ValueOrMissing
                                reason={t('missingReason.noPassDays')}
                                value={format.days(out.daysToPassP50)}
                            />
                        )}
                    </ComputedCell>
                ),
                header: t('portfolio.medianDays'),
                id: 'days',
                meta: {
                    cardPriority: DataTableCardPriority.Detail,
                    kind: DataTableColumnKind.Number,
                },
            },
            rowActionsColumn<PortfolioTableRow>({
                actionsOf: ({ entry, firm, plan }) => [
                    editRowAction(() =>
                        onEdit({
                            ...entry,
                            firmId: firm.id,
                            planId: plan.id,
                        }),
                    ),
                    {
                        confirm: {
                            confirmLabel: t('portfolio.remove'),
                            description: t('portfolio.removeDescription'),
                            title: t('portfolio.removeTitle', {
                                label: `${firm.displayName} ${format.planName(plan.label)}`,
                            }),
                        },
                        icon: Trash2,
                        isDestructive: true,
                        kind: RowActionKind.Select,
                        label: t('portfolio.remove'),
                        onSelect: () => onRemove(entry.id),
                    },
                ],
                labelOf: ({ firm, plan }) =>
                    `${firm.displayName} ${format.planName(plan.label)}`,
            }),
        ],
        [
            format,
            globalInstrument,
            globalStopPoints,
            onEdit,
            onRemove,
            t,
            toolsText,
        ],
    );

    return (
        <DataTable
            className="max-md:-mt-5 max-md:*:data-[slot=data-table-frame]:border-t-0"
            columns={columns}
            data={rows}
            kind={DataTableKind.Comparison}
            rowId={(r) => r.entry.id}
            skeletonRows={rows.length}
            tableClassName="app-prop-calculator__portfolio-table tabular-nums"
        />
    );
}

function simulatableEntries(
    firms: readonly TradingFirm[],
    accepted: readonly PortfolioEntry[],
): SimulatableEntry[] {
    const simulatable: SimulatableEntry[] = [];
    for (const entry of accepted) {
        const plan = firms
            .find((f) => f.id === entry.firmId)
            ?.findPlan(entry.planId);
        if (plan !== undefined) simulatable.push({ entry, plan });
    }
    return simulatable;
}
