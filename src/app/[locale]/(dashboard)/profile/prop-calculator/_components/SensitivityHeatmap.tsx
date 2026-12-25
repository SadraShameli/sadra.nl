'use client';

import { useMemo, useState } from 'react';
import { z } from 'zod';

import { packInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationInputs';
import { PanelSubheading } from '~/components/PanelSubheading';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
    DataTableNarrowLayout,
} from '~/components/ui/data-table';
import { HEAT_STEP_CLASSES, HeatScale } from '~/components/ui/heat-scale';
import { HeatTip } from '~/components/ui/heat-tip';
import InfoPopover from '~/components/ui/info-popover';
import { Skeleton, SkeletonText } from '~/components/ui/skeleton';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import { type SimInputs } from '~/lib/prop-calculator';
import { simInputsSizingIssue } from '~/lib/prop-calculator/simulator';
import { ToolSectionId } from '~/lib/site/toolSectionIds';
import { cn } from '~/lib/utilities';

import { ComputationId } from './ComputationId';
import { panelDescription } from './kpiDescriptions';
import { runSimulation } from './runSimulation';
import { simInputsCacheKey, SimInputsKeyField } from './simInputsCacheKey';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import { ToolSection } from './ToolSection';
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
const RR_STEPS: readonly number[] = RR_RATIOS;
const WINRATE_STEPS: readonly number[] = WINRATES;
const DEBOUNCE_MS = 700;
const LOWEST_TILE_SHARE = 0.01;
const METRIC_ORDER: readonly SensitivityMetric[] = [
    SensitivityMetric.EvalPass,
    SensitivityMetric.FundedSurvival,
    SensitivityMetric.MonthlyNet,
    SensitivityMetric.EvPerAttempt,
];

const HEATMAP_TABLE_CLASS = cn(
    'app-prop-calculator__sensitivity-table',
    'min-w-80 table-fixed text-xs tabular-nums [&_th]:text-xs',
    '[&_tr>*]:p-0.5!  [&_tr>*:first-child]:w-13 [&_tr>*:first-child]:pl-2!',
);

interface HeatLegendProperties {
    hasBreakEven: boolean;
    high: null | string;
    low: null | string;
}

interface HeatmapCellsProperties {
    cells: Cell[];
    currentRR: number;
    currentWinrate: number;
    hasEval: boolean;
    metric: SensitivityMetric;
    scale: HeatScale;
}

interface HeatmapProperties {
    cells: Cell[];
    className: string | undefined;
    currentRR: number;
    currentWinrate: number;
    description: string;
    hasEval: boolean;
    metric: SensitivityMetric;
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
    const hasEval = !baseInputs.plan.isInstantFunded;
    const metrics = METRIC_ORDER.filter(
        (metric) => hasEval || metric !== SensitivityMetric.EvalPass,
    );
    const [chosenMetric, setPhoneMetric] = useState(SensitivityMetric.EvalPass);
    const phoneMetric =
        hasEval || chosenMetric !== SensitivityMetric.EvalPass
            ? chosenMetric
            : SensitivityMetric.FundedSurvival;
    const descriptions: Readonly<Record<SensitivityMetric, string>> = {
        [SensitivityMetric.EvalPass]: panelDescription(
            pagesText,
            'sensitivityPass',
        ),
        [SensitivityMetric.EvPerAttempt]: t('sensitivity.evDescription'),
        [SensitivityMetric.FundedSurvival]: panelDescription(
            pagesText,
            'sensitivityFundedSurvival',
        ),
        [SensitivityMetric.MonthlyNet]: panelDescription(
            pagesText,
            'sensitivityNet',
        ),
    };

    return (
        <ToolSection
            description={t('sensitivity.lead')}
            id={ToolSectionId.Sensitivity}
            isComputing={pending}
            isPanel
            title={t('sensitivity.heading')}
        >
            <SimulationFailureNotice message={error} />
            {error === null && (
                <>
                    <div className="flex items-center gap-3 md:hidden">
                        <ToolbarSelect
                            label={t('sensitivity.shown')}
                            onValueChange={(value) =>
                                setPhoneMetric(
                                    z.enum(SensitivityMetric).parse(value),
                                )
                            }
                            options={metrics.map((metric) => ({
                                label: t(`sensitivity.title.${metric}`),
                                value: metric,
                            }))}
                            value={phoneMetric}
                        />
                        <InfoPopover
                            title={t(`sensitivity.title.${phoneMetric}`)}
                        >
                            {descriptions[phoneMetric]}
                        </InfoPopover>
                    </div>
                    <div className="app-prop-calculator__sensitivity-heatmap grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
                        {metrics.map((metric) => (
                            <Heatmap
                                cells={cells}
                                className={
                                    metric === phoneMetric
                                        ? undefined
                                        : 'max-md:hidden'
                                }
                                currentRR={currentRR}
                                currentWinrate={currentWinrate}
                                description={descriptions[metric]}
                                hasEval={hasEval}
                                key={metric}
                                metric={metric}
                            />
                        ))}
                    </div>
                </>
            )}
        </ToolSection>
    );
}

function buildCacheKey(inputs: Omit<SimInputs, 'riskPerTrade'>): string {
    return simInputsCacheKey(inputs, {
        omit: [SimInputsKeyField.RrRatio, SimInputsKeyField.Winrate],
    });
}

function formatMetricValue(
    format: LocaleFormat,
    value: number,
    metric: SensitivityMetric,
): string {
    switch (metric) {
        case SensitivityMetric.EvalPass:
        case SensitivityMetric.FundedSurvival: {
            return format.percent(value, 0);
        }
        case SensitivityMetric.EvPerAttempt:
        case SensitivityMetric.MonthlyNet: {
            return format.compactCurrency(value);
        }
    }
}

function HeatLegend({ hasBreakEven, high, low }: HeatLegendProperties) {
    const { t } = useText('propTools');
    return (
        <span className="app-prop-calculator__heat-legend flex items-center gap-2 text-xs text-ink-muted tabular-nums">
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
            {hasBreakEven && (
                <span className="ml-2 flex items-center gap-1.5">
                    <span aria-hidden className="h-3 w-0.5 bg-ink" />
                    {t('sensitivity.profitLine')}
                </span>
            )}
        </span>
    );
}

function Heatmap({
    cells,
    className,
    currentRR,
    currentWinrate,
    description,
    hasEval,
    metric,
}: HeatmapProperties) {
    const { format, t } = useText('propTools');
    const scale = useMemo(() => metricScale(cells, metric), [cells, metric]);
    const isScaleKnown = cells.length > 0 || scale === HeatScale.PROBABILITY;
    return (
        <div
            className={cn(
                `app-prop-calculator__sensitivity-${metric}`,
                'flex min-w-0 flex-col gap-2',
                className,
            )}
        >
            <PanelSubheading className="max-md:hidden" info={description}>
                {t(`sensitivity.title.${metric}`)}
            </PanelSubheading>
            <HeatLegend
                hasBreakEven={isMoneyMetric(metric)}
                high={
                    isScaleKnown
                        ? formatMetricValue(format, scale.high, metric)
                        : null
                }
                low={
                    isScaleKnown
                        ? formatMetricValue(format, scale.low, metric)
                        : null
                }
            />
            <p className="m-0 mt-1 pl-13 text-center text-xs text-ink-muted">
                {t('inputs.rewardToRisk')}
            </p>
            <HeatmapCells
                cells={cells}
                currentRR={currentRR}
                currentWinrate={currentWinrate}
                hasEval={hasEval}
                metric={metric}
                scale={scale}
            />
        </div>
    );
}

function HeatmapCells({
    cells,
    currentRR,
    currentWinrate,
    hasEval,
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
                    const display = cell ? tileText(format, cell, metric) : '';
                    const tooltip = cell
                        ? t('sensitivity.tooltip', {
                              ev: format.currency(cell.evPerAttempt),
                              hasEval: hasEval ? 'yes' : 'no',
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
                        return <Skeleton className="h-9 w-full rounded-sm" />;
                    const value = metricValue(cell, metric);
                    return (
                        <HeatTip text={tooltip}>
                            <span
                                className={cn(
                                    'relative flex h-9 w-full items-center justify-center rounded-sm font-medium tracking-tight transition-colors',
                                    scale.tileClassName(value),
                                    isMoneyMetric(metric) &&
                                        profitLineClass(cells, cell, metric),
                                    isCurrent &&
                                        'outline-2 outline-offset-1 outline-ink',
                                )}
                                data-heat-step={scale.step(value)}
                            >
                                {display}
                            </span>
                        </HeatTip>
                    );
                },
                header: format.ratio(rr),
                id: `rr-${rr}`,
                meta: { align: DataTableAlign.Center },
            });
        }
        return cols;
    }, [cells, closestRR, closestWinrate, format, hasEval, metric, scale, t]);

    return (
        <DataTable<HeatmapRow>
            columns={columns}
            data={rows}
            kind={DataTableKind.Sequence}
            narrowLayout={DataTableNarrowLayout.Scroll}
            rowId={(r) => String(r.winrate)}
            skeletonRows={WINRATES.length}
            tableClassName={HEATMAP_TABLE_CLASS}
        />
    );
}

function isMoneyMetric(metric: SensitivityMetric): boolean {
    switch (metric) {
        case SensitivityMetric.EvalPass:
        case SensitivityMetric.FundedSurvival: {
            return false;
        }
        case SensitivityMetric.EvPerAttempt:
        case SensitivityMetric.MonthlyNet: {
            return true;
        }
    }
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

function profitLineClass(
    cells: readonly Cell[],
    cell: Cell,
    metric: SensitivityMetric,
): string | undefined {
    if (metricValue(cell, metric) <= 0) return undefined;
    const isLossAt = (winrate: number | undefined, rr: number | undefined) => {
        const neighbor = cells.find(
            (candidate) => candidate.winrate === winrate && candidate.rr === rr,
        );
        return neighbor !== undefined && metricValue(neighbor, metric) <= 0;
    };
    const winrateIndex = WINRATE_STEPS.indexOf(cell.winrate);
    const rrIndex = RR_STEPS.indexOf(cell.rr);
    return cn(
        isLossAt(cell.winrate, RR_STEPS[rrIndex - 1]) &&
            'before:absolute before:-inset-y-0.75 before:-left-0.75 before:w-0.5 before:bg-ink',
        isLossAt(WINRATE_STEPS[winrateIndex - 1], cell.rr) &&
            'after:absolute after:-inset-x-0.75 after:-top-0.75 after:h-0.5 after:bg-ink',
    );
}

function tileText(
    format: LocaleFormat,
    cell: Cell,
    metric: SensitivityMetric,
): string {
    const value = metricValue(cell, metric);
    switch (metric) {
        case SensitivityMetric.EvalPass:
        case SensitivityMetric.FundedSurvival: {
            if (value < LOWEST_TILE_SHARE / 2)
                return `<${format.percent(LOWEST_TILE_SHARE, 0)}`;
            if (value > 1 - LOWEST_TILE_SHARE / 2)
                return `>${format.percent(1 - LOWEST_TILE_SHARE, 0)}`;
            break;
        }
        case SensitivityMetric.EvPerAttempt:
        case SensitivityMetric.MonthlyNet: {
            return format.compactNumber(value);
        }
    }
    return format.percent(value, 0);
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
        (signal) =>
            runSimulation(signal, 'sensitivity', {
                input: packInputs(baseInputs),
                ratios: RR_RATIOS,
                winrates: WINRATES,
            }),
        [],
        simInputsSizingIssue(baseInputs),
    );

    return { cells, error, pending };
}
