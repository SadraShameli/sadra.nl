'use client';

import { LayoutGrid, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/prop-calculator/_workers/simulationInputs';
import { MissingValue } from '~/components/MissingValue';
import {
    editRowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState } from '~/components/ui/empty-state';
import { Skeleton } from '~/components/ui/skeleton';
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
const MAX_TRIALS = 500;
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
            const trials = Math.min(MAX_TRIALS, baseInputs.trials);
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
                        trials,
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

    return (
        <ToolPanel
            actions={
                <>
                    {portfolio.length > 0 && (
                        <Button
                            className="h-7 px-2.5 text-xs text-muted-foreground"
                            onClick={() => onPortfolioChange([])}
                            size="sm"
                            type="button"
                            variant="outline"
                        >
                            {t('portfolio.clearAll')}
                        </Button>
                    )}
                    <Button
                        className="h-7 px-2.5 text-xs"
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
                        variant="outline"
                    >
                        {t('portfolio.add')}
                    </Button>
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
                    description={t('portfolio.emptyDescription')}
                    icon={LayoutGrid}
                    title={t('portfolio.emptyTitle')}
                />
            ) : (
                <div className="flex flex-col gap-4">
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
                                            : format.compactCurrency(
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
                                            : String(totals.totalAccounts),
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
                        pending={isPending}
                        portfolio={portfolio}
                        simmed={simmed}
                    />
                </div>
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
        caption: t('portfolio.roiCaption'),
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
    className,
    row: { isAwaitingResult, sim },
}: {
    children: (out: SimOutputs) => React.ReactNode;
    className?: string;
    row: PortfolioTableRow;
}) {
    const { t } = useText('propTools');
    if (!sim) {
        return isAwaitingResult ? (
            <Skeleton className="h-4 w-12" />
        ) : (
            <MissingValue reason={t('portfolio.notSimulated')} />
        );
    }
    return <span className={className}>{children(sim.out)}</span>;
}

function describePositionSizing(
    { format, t }: ToolsText,
    entry: PortfolioEntry,
    globalInstrument: InstrumentSymbol | null,
    globalStopPoints: null | number,
): string {
    const instrument = entry.instrument ?? globalInstrument;
    if (instrument === null) return t('notEnforced');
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
    { t }: ToolsText,
    firms: readonly TradingFirm[],
    { item }: SizingRefusal<PortfolioEntry>,
    issue: string,
): string {
    const firm = firms.find((f) => f.id === item.firmId);
    const plan = firm?.findPlan(item.planId);
    const label = [firm?.displayName, plan?.label]
        .filter((part) => part !== undefined)
        .join(' ');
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
    pending,
    portfolio,
    simmed,
}: {
    awaitedIds: ReadonlySet<string>;
    firms: readonly TradingFirm[];
    globalInstrument: InstrumentSymbol | null;
    globalStopPoints: null | number;
    onEdit: (entry: PortfolioEntry) => void;
    onRemove: (id: string) => void;
    pending: boolean;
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
                accessorFn: (r) => r.firm.displayName,
                cell: ({ row }) => row.original.firm.displayName,
                header: t('column.firm'),
                id: 'firm',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => r.plan.label,
                cell: ({ row }) => row.original.plan.label,
                header: t('column.plan'),
                id: 'plan',
            },
            {
                accessorFn: (r) => r.entry.count,
                cell: ({ row }) => (
                    <span className="font-medium tabular-nums">
                        {row.original.entry.count}
                        <span className="text-muted-foreground">
                            {' / '}
                            {row.original.firm.maxFundedAccounts(
                                row.original.plan,
                            )}
                        </span>
                    </span>
                ),
                header: t('column.accounts'),
                id: 'accounts',
            },
            {
                accessorFn: (r) =>
                    t(
                        hasCouponDiscount(r.entry)
                            ? 'portfolio.couponApplied'
                            : 'portfolio.couponNone',
                    ),
                cell: ({ row }) =>
                    t(
                        hasCouponDiscount(row.original.entry)
                            ? 'portfolio.couponApplied'
                            : 'portfolio.couponNone',
                    ),
                header: t('portfolio.coupon'),
                id: 'coupon',
            },
            {
                accessorFn: (r) =>
                    r.entry.instrument ?? globalInstrument ?? undefined,
                cell: ({ row }) =>
                    describePositionSizing(
                        toolsText,
                        row.original.entry,
                        globalInstrument,
                        globalStopPoints,
                    ),
                header: t('portfolio.sizing'),
                id: 'sizing',
            },
            {
                accessorFn: (r) => r.sim?.out.evalPassProbability,
                cell: ({ row }) => (
                    <ComputedCell row={row.original}>
                        {(out) =>
                            shareOfTrialsText(
                                format,
                                out,
                                out.evalPassProbability,
                            )
                        }
                    </ComputedCell>
                ),
                header: t('column.evalPass'),
                id: 'evalPass',
            },
            {
                accessorFn: (r) => r.sim?.out.fundedSurvivalProbability,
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
                header: t('column.fundedSurvive'),
                id: 'fundedSurvive',
            },
            {
                accessorFn: (r) => r.sim && measuredPassDays(r.sim.out),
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
                header: t('column.daysP50'),
                id: 'days',
            },
            {
                accessorFn: (r) =>
                    r.sim
                        ? r.sim.out.expectedMonthlyNet / r.entry.count
                        : undefined,
                cell: ({ row }) => (
                    <ComputedCell row={row.original}>
                        {(out) =>
                            format.currency(
                                out.expectedMonthlyNet /
                                    row.original.entry.count,
                            )
                        }
                    </ComputedCell>
                ),
                header: t('portfolio.netPerAccount'),
                id: 'net',
            },
            {
                accessorFn: (r) => r.sim?.out.expectedMonthlyNet,
                cell: ({ row }) => (
                    <ComputedCell
                        className="font-semibold text-foreground"
                        row={row.original}
                    >
                        {(out) => format.currency(out.expectedMonthlyNet)}
                    </ComputedCell>
                ),
                header: t('portfolio.combinedNet'),
                id: 'combined',
            },
            {
                accessorFn: (r) =>
                    r.sim
                        ? r.sim.out.expectedTotalCost / r.entry.count
                        : undefined,
                cell: ({ row }) => (
                    <ComputedCell
                        className="text-muted-foreground"
                        row={row.original}
                    >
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
                                label: `${firm.displayName} ${plan.label}`,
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
                    `${firm.displayName} ${plan.label}`,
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
            columns={columns}
            data={rows}
            isLoading={pending && simmed.length === 0}
            kind={DataTableKind.Comparison}
            rowId={(r) => r.entry.id}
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
