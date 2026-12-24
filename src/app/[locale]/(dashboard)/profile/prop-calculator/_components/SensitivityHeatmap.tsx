'use client';

import { useMemo } from 'react';

import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { ToolPanel } from '~/components/ToolPanel';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
    DataTableNarrowLayout,
} from '~/components/ui/data-table';
import { HEAT_STEP_CLASSES, HeatScale } from '~/components/ui/heat-scale';
import { Skeleton, SkeletonText } from '~/components/ui/skeleton';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import { type SimInputs } from '~/lib/prop-calculator';
import { simInputsSizingIssue } from '~/lib/prop-calculator/simulator';
import { cn } from '~/lib/utilities';

import { ComputationId } from './ComputationId';
import { panelDescription } from './kpiDescriptions';
import { runSimulation } from './runSimulation';
import { simInputsCacheKey, SimInputsKeyField } from './simInputsCacheKey';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import { useDebouncedComputation } from './useDebouncedSimulation';

enum SensitivityMetric {
    EvalPass = 'eval-pass',
    EvPerAttempt = 'ev-per-attempt',
    FundedSurvival = 'funded-survive',
    MonthlyNet = 'net',
}

export interface Cell {
    evalPass: number;
    evPerAttempt: number;
    fundedSurvival: number;
    monthlyNet: number;
    rr: number;
    trials: number;
    winrate: number;
}

interface HeatmapRow {
    cellsByRr: Map<number, Cell>;
    winrate: number;
}

const WINRATES = [0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6] as const;
const RR_RATIOS = [1, 1.5, 2, 2.5, 3, 3.5, 4] as const;
const DEBOUNCE_MS = 700;
const MAX_TRIALS = 300;

const HEATMAP_TABLE_CLASS = cn(
    'app-prop-calculator__sensitivity-table',
    'text-xs tabular-nums',
    'max-md:[&_td]:px-1',
    'max-md:[&_tr>*:first-child]:sticky max-md:[&_tr>*:first-child]:left-0 max-md:[&_tr>*:first-child]:z-10 max-md:[&_tr>*:first-child]:bg-background max-md:[&_tr>*:first-child]:px-2',
);

const PENDING_ROWS_CLASS = '[&_tbody_tr]:h-[3.0625rem]';

interface HeatLegendProperties {
    high: null | string;
    low: null | string;
}

interface HeatmapCardProperties {
    cells: Cell[];
    currentRR: number;
    currentWinrate: number;
    description: string;
    metric: SensitivityMetric;
    pending: boolean;
}

interface HeatmapCellsProperties {
    cells: Cell[];
    currentRR: number;
    currentWinrate: number;
    metric: SensitivityMetric;
    scale: HeatScale;
}

interface SensitivityHeatmapProperties {
    baseInputs: SimInputs;
    currentRR: number;
    currentWinrate: number;
}

export default function SensitivityHeatmap({
    baseInputs,
    currentRR,
    currentWinrate,
}: SensitivityHeatmapProperties) {
    const { t } = useText('propTools');
    const pagesText = useText('propToolPages');
    const { cells, error, pending } = useSensitivityGrid(baseInputs);

    if (error !== null) return <SimulationFailureNotice message={error} />;

    return (
        <div
            className={cn(
                'app-prop-calculator__sensitivity-heatmap',
                'grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]',
            )}
        >
            <HeatmapCard
                cells={cells}
                currentRR={currentRR}
                currentWinrate={currentWinrate}
                description={panelDescription(pagesText, 'sensitivityPass')}
                metric={SensitivityMetric.EvalPass}
                pending={pending}
            />
            <HeatmapCard
                cells={cells}
                currentRR={currentRR}
                currentWinrate={currentWinrate}
                description={panelDescription(
                    pagesText,
                    'sensitivityFundedSurvival',
                )}
                metric={SensitivityMetric.FundedSurvival}
                pending={pending}
            />
            <HeatmapCard
                cells={cells}
                currentRR={currentRR}
                currentWinrate={currentWinrate}
                description={panelDescription(pagesText, 'sensitivityNet')}
                metric={SensitivityMetric.MonthlyNet}
                pending={pending}
            />
            <HeatmapCard
                cells={cells}
                currentRR={currentRR}
                currentWinrate={currentWinrate}
                description={t('sensitivity.evDescription')}
                metric={SensitivityMetric.EvPerAttempt}
                pending={pending}
            />
        </div>
    );
}

function buildCacheKey(inputs: Omit<SimInputs, 'riskPerTrade'>): string {
    return simInputsCacheKey(inputs, {
        omit: [SimInputsKeyField.RrRatio, SimInputsKeyField.Winrate],
    });
}

function cellDisplay(
    format: LocaleFormat,
    cell: Cell,
    metric: SensitivityMetric,
): string {
    return formatMetricValue(
        format,
        metricValue(cell, metric),
        metric,
        cell.trials,
    );
}

function formatMetricValue(
    format: LocaleFormat,
    value: number,
    metric: SensitivityMetric,
    trials: null | number,
): string {
    switch (metric) {
        case SensitivityMetric.EvalPass:
        case SensitivityMetric.FundedSurvival: {
            return format.simulatedShare(value, trials, 0);
        }
        case SensitivityMetric.EvPerAttempt:
        case SensitivityMetric.MonthlyNet: {
            return format.compactCurrency(value);
        }
    }
}

function HeatLegend({ high, low }: HeatLegendProperties) {
    const { t } = useText('propTools');
    return (
        <span className="app-prop-calculator__heat-legend flex items-center gap-2 text-xs tabular-nums">
            <span data-heat-legend-end>
                {low ?? <SkeletonText className="w-8" />}
            </span>
            <span
                aria-label={
                    high === null || low === null
                        ? undefined
                        : t('sensitivity.legend', { high, low })
                }
                className="flex h-2 w-24 overflow-hidden rounded-full border border-line-faint"
                role="img"
            >
                {HEAT_STEP_CLASSES.map((stepClassName) => (
                    <span
                        className={cn('flex-1', stepClassName)}
                        key={stepClassName}
                    />
                ))}
            </span>
            <span data-heat-legend-end>
                {high ?? <SkeletonText className="w-8" />}
            </span>
        </span>
    );
}

function HeatmapCard({
    cells,
    currentRR,
    currentWinrate,
    description,
    metric,
    pending,
}: HeatmapCardProperties) {
    const { format, t } = useText('propTools');
    const scale = useMemo(() => metricScale(cells, metric), [cells, metric]);
    const isScaleKnown = cells.length > 0 || scale === HeatScale.PROBABILITY;
    return (
        <ToolPanel
            className={`app-prop-calculator__sensitivity-${metric}`}
            description={
                <HeatLegend
                    high={
                        isScaleKnown
                            ? formatMetricValue(
                                  format,
                                  scale.high,
                                  metric,
                                  null,
                              )
                            : null
                    }
                    low={
                        isScaleKnown
                            ? formatMetricValue(format, scale.low, metric, null)
                            : null
                    }
                />
            }
            info={description}
            isComputing={pending}
            title={t(`sensitivity.title.${metric}`)}
            titleAs="h3"
        >
            <HeatmapCells
                cells={cells}
                currentRR={currentRR}
                currentWinrate={currentWinrate}
                metric={metric}
                scale={scale}
            />
        </ToolPanel>
    );
}

function HeatmapCells({
    cells,
    currentRR,
    currentWinrate,
    metric,
    scale,
}: HeatmapCellsProperties) {
    const { format, t } = useText('propTools');
    const rows = useMemo<HeatmapRow[]>(
        () =>
            WINRATES.map((winrate) => {
                const cellsByRr = new Map<number, Cell>();
                for (const c of cells) {
                    if (c.winrate === winrate) cellsByRr.set(c.rr, c);
                }
                return { cellsByRr, winrate };
            }),
        [cells],
    );

    const closestWinrate = nearest(currentWinrate, WINRATES);
    const closestRR = nearest(currentRR, RR_RATIOS);

    const columns = useMemo<DataTableColumn<HeatmapRow>[]>(() => {
        const cols: DataTableColumn<HeatmapRow>[] = [
            {
                cell: ({ row }) => (
                    <span className="text-muted-foreground">
                        {format.percent(row.original.winrate, 0)}
                    </span>
                ),
                header: t('sensitivity.corner'),
                id: 'winrate',
                meta: { isRowHeader: true },
            },
        ];
        for (const rr of RR_RATIOS) {
            cols.push({
                cell: ({ row }) => {
                    const cell = row.original.cellsByRr.get(rr);
                    const isCurrent =
                        row.original.winrate === closestWinrate &&
                        rr === closestRR;
                    const display = cell
                        ? cellDisplay(format, cell, metric)
                        : '';
                    const tooltip = cell
                        ? t('sensitivity.tooltip', {
                              ev: format.currency(cell.evPerAttempt),
                              net: format.currency(cell.monthlyNet),
                              pass: format.simulatedShare(
                                  cell.evalPass,
                                  cell.trials,
                              ),
                              ratio: format.exact(rr),
                              survive: format.simulatedShare(
                                  cell.fundedSurvival,
                                  cell.trials,
                              ),
                              winrate: format.percent(row.original.winrate, 0),
                          })
                        : '';
                    if (!cell)
                        return <Skeleton className="h-9 w-12 rounded-sm" />;
                    const value = metricValue(cell, metric);
                    return (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span
                                    className={cn(
                                        'flex h-9 w-12 items-center justify-center rounded-sm text-ink transition-colors',
                                        scale.tileClassName(value),
                                        isCurrent &&
                                            'outline-2 -outline-offset-2 outline-ink',
                                    )}
                                    data-heat-step={scale.step(value)}
                                >
                                    {display}
                                </span>
                            </TooltipTrigger>
                            <TooltipContent className="whitespace-pre-line">
                                {tooltip}
                            </TooltipContent>
                        </Tooltip>
                    );
                },
                header: `${format.exact(rr)}:1`,
                id: `rr-${rr}`,
                meta: { align: DataTableAlign.Center },
            });
        }
        return cols;
    }, [closestRR, closestWinrate, format, metric, scale, t]);

    return (
        <DataTable<HeatmapRow>
            columns={columns}
            data={rows}
            kind={DataTableKind.Sequence}
            narrowLayout={DataTableNarrowLayout.Scroll}
            rowId={(r) => String(r.winrate)}
            skeletonRows={WINRATES.length}
            tableClassName={cn(
                HEATMAP_TABLE_CLASS,
                cells.length === 0 && PENDING_ROWS_CLASS,
            )}
        />
    );
}

function metricScale(
    cells: readonly Cell[],
    metric: SensitivityMetric,
): HeatScale {
    switch (metric) {
        case SensitivityMetric.EvalPass:
        case SensitivityMetric.FundedSurvival: {
            return HeatScale.PROBABILITY;
        }
        case SensitivityMetric.EvPerAttempt:
        case SensitivityMetric.MonthlyNet: {
            return HeatScale.spanning(
                cells.map((cell) => metricValue(cell, metric)),
            );
        }
    }
}

function metricValue(cell: Cell, metric: SensitivityMetric): number {
    switch (metric) {
        case SensitivityMetric.EvalPass: {
            return cell.evalPass;
        }
        case SensitivityMetric.EvPerAttempt: {
            return cell.evPerAttempt;
        }
        case SensitivityMetric.FundedSurvival: {
            return cell.fundedSurvival;
        }
        case SensitivityMetric.MonthlyNet: {
            return cell.monthlyNet;
        }
    }
}

function nearest<T extends number>(target: number, options: readonly T[]): T {
    return options.reduce((best, v) =>
        Math.abs(v - target) < Math.abs(best - target) ? v : best,
    );
}

function useSensitivityGrid(baseInputs: SimInputs): {
    cells: Cell[];
    error: null | string;
    pending: boolean;
} {
    const key = buildCacheKey(baseInputs);
    const {
        error,
        pending,
        result: cells,
    } = useDebouncedComputation(
        ComputationId.Sensitivity,
        key,
        DEBOUNCE_MS,
        (signal) => {
            const trials = Math.min(MAX_TRIALS, baseInputs.trials);
            return runSimulation(signal, 'sensitivity', {
                input: packInputs({ ...baseInputs, trials }),
                ratios: RR_RATIOS,
                winrates: WINRATES,
            });
        },
        [],
        simInputsSizingIssue(baseInputs),
    );

    return { cells, error, pending };
}
