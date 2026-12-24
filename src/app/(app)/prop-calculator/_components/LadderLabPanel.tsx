'use client';

import { Check, FlaskConical, X } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { z } from 'zod';

import { HEADER_SCROLL_MARGIN } from '~/app/(app)/_components/headerHeight';
import { MISSING_REASON } from '~/app/(app)/prop-calculator/_components/missingReasons';
import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { InfoNote } from '~/components/InfoNote';
import { PanelSubheading } from '~/components/PanelSubheading';
import {
    type RowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { DataTable, type DataTableColumn } from '~/components/ui/data-table';
import { EmptyState } from '~/components/ui/empty-state';
import { Field, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Progress } from '~/components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import {
    formatCurrency,
    formatPercent,
    formatSimulatedShare,
} from '~/lib/format';
import {
    ALL_INSTRUMENTS,
    type DayPolicy,
    DEFAULT_RUNG_SIZING,
    defaultLadderGridMax,
    evalContractLimit,
    INSTRUMENTS,
    InstrumentSymbol,
    type LadderGridConfig,
    type LadderScore,
    ladderSum,
    MAX_LADDER_SLOTS,
    minStopPoints,
    resolvePositionSizing,
    RungSizing,
    type SimInputs,
} from '~/lib/prop-calculator';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import { RankingSurface } from '~/lib/prop-calculator/advisor/actions';

import {
    useCalculatorActions,
    useCalculatorInputs,
    useLabSlots,
} from './CalculatorProvider';
import DayStopRulePicker from './DayStopRulePicker';
import { instrumentPointValueLabel } from './instrumentLabels';
import { describeLadderIgnoredInputs } from './ladderIgnoredInputs';
import {
    displayedLadderSlot,
    initialLadderLabForm,
    isActiveLadderRow,
    labViewForSlot,
    LadderLabViewKind,
    type LadderRowAction,
    ladderRowAction,
    LadderRowActionKind,
    ladderSearchInputsFor,
    settledSlotEvent,
} from './ladderLabRestore';
import {
    type LadderDisplayInstrument,
    type LadderLabForm,
    LadderSlotEvent,
    ladderSlotFor,
} from './ladderResultSlot';
import {
    type LadderProgress,
    LadderRunPhase,
    type LadderSearchInputs,
    type LadderSearchState,
} from './ladderSearchTypes';
import { describeUnscorableLadderRun } from './ladderUnscorable';
import { CalculatorObjectiveChip } from './ObjectiveChip';
import {
    ladderObjectiveStar,
    ladderRungPlacements,
    riskTableObjective,
} from './objectiveRanking';
import {
    RUNG_SIZING_LABELS,
    RUNG_SIZING_OPTIONS,
    RUNG_SIZING_OUTCOMES,
    UNAFFORDABLE_RUNG_LABEL,
} from './rungSizingLabels';
import { useLadderSearch } from './useLadderSearch';
import { ValueOrMissing } from './ValueOrMissing';

const LadderFrontierChartView = dynamic(
    () => import('./charts/LadderFrontierChartView'),
    { loading: () => <ChartSkeleton size={ChartSize.Compact} /> },
);

interface LadderLabPanelProperties {
    activePolicy: DayPolicy | null;
    baseInputs: SimInputs;
    onApply: (policy: DayPolicy | null) => void;
}

interface LatestLadderRun {
    displayInstrument: LadderDisplayInstrument;
    runInputs: LadderSearchInputs | null;
    search: LadderSearchState;
}

const INSTRUMENT_NOT_SET = 'not-set';
const LADDER_INSTRUMENT_OPTIONS: readonly {
    label: string;
    value: InstrumentSymbol | typeof INSTRUMENT_NOT_SET;
}[] = [
    { label: 'Not set', value: INSTRUMENT_NOT_SET },
    ...ALL_INSTRUMENTS.map((spec) => ({
        label: instrumentPointValueLabel(spec),
        value: spec.symbol,
    })),
];
const instrumentSymbolSchema = z.enum(InstrumentSymbol);
const rungSizingSchema = z.enum(RungSizing);

export default function LadderLabPanel({
    activePolicy,
    baseInputs,
    onApply,
}: LadderLabPanelProperties) {
    const {
        idleDayProbability,
        instrument: sizingInstrument,
        maxAttempts,
        plan,
        rebuyLagDays,
        stopPoints,
    } = baseInputs;
    const ignoredInputsNote = describeLadderIgnoredInputs({
        idleDayProbability,
        maxAttempts,
        rebuyLagDays,
    });
    const cushion = plan.drawdown.amount;
    const positionSizing = resolvePositionSizing(sizingInstrument, stopPoints);
    const { ladderSlot } = useLabSlots();
    const { state: calculatorState } = useCalculatorInputs();
    const objectiveView = riskTableObjective(
        calculatorState.objective,
        RankingSurface.Ladder,
    );
    const { setRungSizing, writeLadderSlot } = useCalculatorActions();
    const activeRungSizing = baseInputs.rungSizing ?? DEFAULT_RUNG_SIZING;
    const [form, setForm] = useState<LadderLabForm>(() =>
        initialLadderLabForm(ladderSlot, cushion, activeRungSizing),
    );
    const {
        displayInstrument: instrument,
        grid: { lo, max, slots, step },
        rungSizing,
        sims,
        stopRule,
    } = form;
    const { cancel, run, runInputs, state } = useLadderSearch();

    const latestRun = useRef<LatestLadderRun>({
        displayInstrument: instrument,
        runInputs,
        search: state,
    });
    useEffect(() => {
        latestRun.current = {
            displayInstrument: instrument,
            runInputs,
            search: state,
        };
    }, [instrument, runInputs, state]);

    useEffect(() => {
        const event = settledSlotEvent(state.phase);
        if (event === null || runInputs === null) return;
        writeLadderSlot(
            event,
            ladderSlotFor(
                event,
                state,
                runInputs,
                latestRun.current.displayInstrument,
            ),
        );
    }, [runInputs, state, writeLadderSlot]);

    useEffect(() => {
        const latest = latestRun;
        return () => {
            const {
                displayInstrument,
                runInputs: inputs,
                search,
            } = latest.current;
            if (inputs === null) return;
            writeLadderSlot(
                LadderSlotEvent.Unmounted,
                ladderSlotFor(
                    LadderSlotEvent.Unmounted,
                    search,
                    inputs,
                    displayInstrument,
                ),
            );
        };
    }, [writeLadderSlot]);

    const currentInputs = useMemo(
        () => ladderSearchInputsFor(baseInputs, form),
        [baseInputs, form],
    );
    const displayedSlot = useMemo(
        () => displayedLadderSlot(state, runInputs, instrument, ladderSlot),
        [instrument, ladderSlot, runInputs, state],
    );
    const view = useMemo(
        () => labViewForSlot(displayedSlot, currentInputs),
        [currentInputs, displayedSlot],
    );

    function setGrid(patch: Partial<LadderGridConfig>) {
        setForm((current) => ({
            ...current,
            grid: { ...current.grid, ...patch },
        }));
    }

    const aliasingFrom = defaultLadderGridMax(cushion);
    const isAliasingRisk = max > aliasingFrom;
    const instrumentSpec = instrument === '' ? null : INSTRUMENTS[instrument];
    const instrumentValue = instrument === '' ? INSTRUMENT_NOT_SET : instrument;
    const pointValue = instrumentSpec?.pointValue ?? null;
    const contractCap =
        instrumentSpec === null
            ? null
            : evalContractLimit(plan.contractLimits, instrumentSpec.isMicro);
    const labPositionSizing = useMemo(
        () =>
            resolvePositionSizing(
                instrument === '' ? undefined : instrument,
                stopPoints,
            ),
        [instrument, stopPoints],
    );

    const scored =
        view.kind === LadderLabViewKind.Restored ||
        view.kind === LadderLabViewKind.InputsChanged
            ? view
            : null;
    const unscorableNote =
        scored === null ? null : describeUnscorableLadderRun(scored.result);
    const starKey = useMemo(
        () =>
            scored === null
                ? null
                : (ladderObjectiveStar(
                      scored.result,
                      objectiveView.effective,
                  )?.ladder.join(',') ?? null),
        [objectiveView.effective, scored],
    );
    const rows = useMemo(() => {
        const result = scored?.result;
        if (!result) return [];
        const seen = new Set<string>();
        const merged: LadderScore[] = [];
        for (const score of [
            ...result.bySpeed,
            ...result.byCost,
            ...result.byPassRate,
        ]) {
            const key = score.ladder.join(',');
            if (seen.has(key)) continue;
            seen.add(key);
            merged.push(score);
        }
        return merged;
    }, [scored?.result]);

    const columns = useMemo<DataTableColumn<LadderScore>[]>(
        () => [
            {
                accessorFn: (r) => ladderLabel(r.ladder),
                cell: ({ row }) => (
                    <span className="font-mono">
                        {ladderLabel(row.original.ladder)}
                        {row.original.ladder.join(',') === starKey && (
                            <span className="ml-1">★</span>
                        )}
                    </span>
                ),
                header: 'Ladder',
                id: 'ladder',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => ladderSum(r.ladder),
                cell: ({ row }) =>
                    formatCurrency(ladderSum(row.original.ladder)),
                header: 'Sum',
                id: 'sum',
            },
            {
                accessorFn: (r) => r.passRate,
                cell: ({ row }) => (
                    <WithStandardError
                        standardError={
                            row.original.passRateStandardError === 0
                                ? null
                                : formatPercent(
                                      row.original.passRateStandardError,
                                      2,
                                  )
                        }
                        value={formatSimulatedShare(
                            row.original.passRate,
                            row.original.trials,
                        )}
                    />
                ),
                header: 'Eval pass',
                id: 'pass',
            },
            {
                accessorFn: (r) => r.expectedDaysToFunded,
                cell: ({ row }) => (
                    <WithStandardError
                        standardError={row.original.expectedDaysToFundedStandardError.toFixed(
                            2,
                        )}
                        value={row.original.expectedDaysToFunded.toFixed(1)}
                    />
                ),
                header: 'Days to funded',
                id: 'days',
            },
            {
                accessorFn: (r) => r.costPerFunded,
                cell: ({ row }) => (
                    <WithStandardError
                        standardError={formatCurrency(
                            row.original.costPerFundedStandardError,
                            2,
                        )}
                        value={formatCurrency(row.original.costPerFunded)}
                    />
                ),
                header: '$ / funded',
                id: 'cost',
            },
            ...(contractCap === null || pointValue === null
                ? []
                : [minStopColumn(contractCap, pointValue)]),
            ...(labPositionSizing === null
                ? []
                : [contractsColumn(labPositionSizing, contractCap)]),
            rowActionsColumn<LadderScore>({
                actionsOf: (row) =>
                    ladderRowActions(
                        ladderRowAction(
                            view,
                            row,
                            activePolicy,
                            activeRungSizing,
                        ),
                        (policy, sizing) => {
                            onApply(policy);
                            setRungSizing(sizing);
                        },
                        () => onApply(null),
                    ),
                labelOf: (row) => ladderLabel(row.ladder),
            }),
        ],
        [
            activePolicy,
            activeRungSizing,
            contractCap,
            labPositionSizing,
            onApply,
            pointValue,
            setRungSizing,
            starKey,
            view,
        ],
    );

    return (
        <div className={HEADER_SCROLL_MARGIN} id="ladder-lab">
            <ToolPanel
                actions={
                    state.phase === LadderRunPhase.Running ? (
                        <>
                            <span className="text-xs text-muted-foreground">
                                {state.progress.completed}/
                                {state.progress.total} ·{' '}
                                {(state.progress.elapsedMs / 1000).toFixed(0)}s
                                elapsed
                                {state.progress.etaMs === null
                                    ? ''
                                    : ` · ~${(state.progress.etaMs / 1000).toFixed(0)}s left`}
                            </span>
                            <Button
                                className="h-7 px-2.5 text-xs"
                                onClick={cancel}
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                Cancel
                            </Button>
                        </>
                    ) : (
                        <Button
                            className="h-7 px-2.5 text-xs"
                            onClick={() => run(currentInputs)}
                            size="sm"
                            type="button"
                        >
                            Run search
                        </Button>
                    )
                }
                className="app-prop-calculator__ladder-lab"
                info={<LadderLabInfo />}
                title="Ladder grid"
                titleAs="h3"
            >
                {state.phase === LadderRunPhase.Running && (
                    <Progress
                        aria-label="Ladder search progress"
                        className="h-1.5"
                        value={ladderProgressPercent(state.progress)}
                    />
                )}

                <CalculatorObjectiveChip />

                <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
                    <NumberField
                        label="Min rung"
                        onChange={(value) => setGrid({ lo: value })}
                        value={lo}
                    />
                    <NumberField
                        label="Max rung"
                        onChange={(value) => setGrid({ max: value })}
                        value={max}
                    />
                    <NumberField
                        label="Step"
                        onChange={(value) => setGrid({ step: value })}
                        value={step}
                    />
                    <NumberField
                        label="Rungs"
                        max={MAX_LADDER_SLOTS}
                        onChange={(value) => setGrid({ slots: value })}
                        value={slots}
                    />
                    <NumberField
                        label="Sims per ladder"
                        onChange={(value) =>
                            setForm((current) => ({ ...current, sims: value }))
                        }
                        value={sims}
                    />
                    <Field>
                        <FieldLabel htmlFor="ladder-lab-instrument">
                            Instrument
                        </FieldLabel>
                        <Select
                            onValueChange={(value) => {
                                const parsed =
                                    value === INSTRUMENT_NOT_SET
                                        ? ''
                                        : instrumentSymbolSchema.safeParse(
                                              value,
                                          ).data;
                                if (parsed !== undefined) {
                                    setForm((current) => ({
                                        ...current,
                                        displayInstrument: parsed,
                                    }));
                                }
                            }}
                            value={instrumentValue}
                        >
                            <SelectTrigger id="ladder-lab-instrument">
                                <SelectValue>
                                    {
                                        LADDER_INSTRUMENT_OPTIONS.find(
                                            (option) =>
                                                option.value ===
                                                instrumentValue,
                                        )?.label
                                    }
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {LADDER_INSTRUMENT_OPTIONS.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <Field>
                        <FieldLabel htmlFor="ladder-day-stop-rule">
                            Day stop rule
                        </FieldLabel>
                        <DayStopRulePicker
                            id="ladder-day-stop-rule"
                            onChange={(value) =>
                                setForm((current) => ({
                                    ...current,
                                    stopRule: value,
                                }))
                            }
                            value={stopRule}
                        />
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="ladder-rung-sizing">
                            {UNAFFORDABLE_RUNG_LABEL}
                        </FieldLabel>
                        <Select
                            onValueChange={(value) => {
                                const parsed =
                                    rungSizingSchema.safeParse(value);
                                if (parsed.success) {
                                    setForm((current) => ({
                                        ...current,
                                        rungSizing: parsed.data,
                                    }));
                                }
                            }}
                            value={rungSizing}
                        >
                            <SelectTrigger id="ladder-rung-sizing">
                                <SelectValue>
                                    {RUNG_SIZING_LABELS[rungSizing]}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {RUNG_SIZING_OPTIONS.map((option) => (
                                    <SelectItem key={option} value={option}>
                                        {RUNG_SIZING_LABELS[option]}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                </div>

                <InfoNote
                    info="Apply also sets the unaffordable rung choice for every trade in the simulation, eval and funded, not only for this ladder."
                    infoTitle="What Apply sets"
                >
                    {positionSizing === null
                        ? 'Contract limits are not applied: set an instrument and a stop in the trading inputs to cap each rung at the eval contract limit.'
                        : `Each rung is capped at the eval contract limit for ${positionSizing.instrument.symbol} with a ${positionSizing.stopPoints} pt stop, as in the simulation.`}
                </InfoNote>

                {ignoredInputsNote !== null && (
                    <StatusRow
                        title={ignoredInputsNote}
                        tone={StatusTone.Warn}
                    />
                )}

                {isAliasingRisk && (
                    <StatusRow
                        detail="They are de-duplicated, so the grid stays honest, but the extra range mostly adds compute rather than distinct strategies."
                        title={`A max rung above ${formatCurrency(aliasingFrom)} is past the point where ladders start aliasing to the same effective strategy on this ${formatCurrency(cushion)} cushion.`}
                        tone={StatusTone.Warn}
                    />
                )}

                {state.phase === LadderRunPhase.Failed && (
                    <Alert variant="destructive">
                        <AlertDescription>{state.reason}</AlertDescription>
                    </Alert>
                )}

                {view.kind === LadderLabViewKind.Cancelled && (
                    <StatusRow title={view.notice} tone={StatusTone.Warn} />
                )}

                {scored === null &&
                    state.phase === LadderRunPhase.Idle &&
                    view.kind !== LadderLabViewKind.Cancelled && (
                        <EmptyState
                            description="Set the grid above and run a search to score every ladder on days to funded, cost per funded account and pass rate."
                            icon={FlaskConical}
                            title="No search run yet"
                        />
                    )}

                {scored && (
                    <div className="flex flex-col gap-5">
                        {scored.kind === LadderLabViewKind.InputsChanged && (
                            <StatusRow
                                title={scored.notice}
                                tone={StatusTone.Warn}
                            />
                        )}

                        <InfoNote
                            info="The ± figures are one standard error of Monte Carlo noise; rows within about 2 SE of each other are statistically tied, so raise the sims per ladder to separate them."
                            infoTitle="Standard errors"
                        >
                            Scored {scored.result.laddersScored} distinct
                            ladders from a {scored.result.gridSize}-ladder grid
                            ({scored.result.droppedAliasCount} aliases removed)
                            in{' '}
                            {(
                                scored.slot.result.progress.elapsedMs / 1000
                            ).toFixed(1)}
                            s.
                        </InfoNote>

                        {unscorableNote !== null && (
                            <StatusRow
                                title={unscorableNote}
                                tone={StatusTone.Warn}
                            />
                        )}

                        <div className="flex flex-col gap-2">
                            <PanelSubheading as="h4">
                                Efficient frontier
                            </PanelSubheading>
                            <LadderFrontierChartView
                                frontier={scored.result.frontier}
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <PanelSubheading as="h4">
                                Ranked ladders ({rows.length})
                            </PanelSubheading>
                            <p className="text-xs text-muted-foreground">
                                {ladderStarText(objectiveView.effective)}
                                {labPositionSizing === null
                                    ? ''
                                    : ' Contracts are display only: whole contracts at your stop, rounded down.'}
                            </p>
                            <DataTable<LadderScore>
                                className="app-prop-calculator__ladder-table text-xs tabular-nums"
                                columns={columns}
                                data={rows}
                                initialSorting={[{ desc: false, id: 'days' }]}
                                isCurrentRow={(r) =>
                                    isActiveLadderRow(
                                        view,
                                        r,
                                        activePolicy,
                                        activeRungSizing,
                                    )
                                }
                                rowId={(r) => r.ladder.join(',')}
                            />
                        </div>
                    </div>
                )}
            </ToolPanel>
        </div>
    );
}

function contractsColumn(
    positionSizing: NonNullable<ReturnType<typeof resolvePositionSizing>>,
    contractCap: null | number,
): DataTableColumn<LadderScore> {
    return {
        accessorFn: (r) =>
            ladderRungPlacements(r.ladder, positionSizing, contractCap)
                ?.map((placement) => placement.contracts)
                .join(' / ') ?? '',
        cell: ({ row }) => {
            const placements =
                ladderRungPlacements(
                    row.original.ladder,
                    positionSizing,
                    contractCap,
                ) ?? [];
            return (
                <span className="text-muted-foreground">
                    {placements
                        .map((placement) => placement.contracts)
                        .join(' / ')}{' '}
                    contracts,{' '}
                    {placements
                        .map((placement) =>
                            formatCurrency(placement.placedRisk),
                        )
                        .join(' / ')}{' '}
                    placed
                </span>
            );
        },
        header: 'Contracts at stop',
        id: 'contracts',
    };
}

function ladderLabel(ladder: readonly number[]): string {
    return ladder.join(' / ');
}

function LadderLabInfo() {
    return (
        <>
            Searches every within-day risk ladder on a grid and scores each one
            on three separate axes: expected days to funded, cost per funded
            account, and eval pass rate. They have different winners, so all
            three are shown rather than blended into one score. Ladders that
            clamp to the same effective strategy are de-duplicated. Each rung
            follows the unaffordable rung choice:
            {RUNG_SIZING_OPTIONS.map((option) => (
                <span className="mt-1 block" key={option}>
                    {RUNG_SIZING_LABELS[option]}: {RUNG_SIZING_OUTCOMES[option]}
                </span>
            ))}
        </>
    );
}

function ladderProgressPercent(progress: LadderProgress): number {
    return progress.total === 0
        ? 0
        : Math.round((progress.completed / progress.total) * 100);
}

function ladderRowActions(
    action: LadderRowAction,
    onApply: (policy: DayPolicy, rungSizing: RungSizing) => void,
    onClear: () => void,
): RowAction[] {
    if (action.kind === LadderRowActionKind.Clear) {
        return [
            {
                icon: X,
                kind: RowActionKind.Select,
                label: 'Clear',
                onSelect: onClear,
            },
        ];
    }
    return [
        {
            icon: Check,
            isDisabled: action.kind === LadderRowActionKind.Unavailable,
            kind: RowActionKind.Select,
            label: 'Apply',
            onSelect: () => {
                if (action.kind === LadderRowActionKind.Apply) {
                    onApply(action.policy, action.rungSizing);
                }
            },
        },
    ];
}

function ladderStarText(objective: SizingObjective): string {
    switch (objective) {
        case SizingObjective.CycleCash: {
            return 'The star marks the cheapest ladder per funded account, an eval-stage proxy for cycle cash.';
        }
        case SizingObjective.MonthlyNet:
        case SizingObjective.RuinFirst: {
            return 'The star marks the fastest ladder to funded, an eval-stage proxy for monthly net.';
        }
    }
}

function minStopColumn(
    contractCap: number,
    pointValue: number,
): DataTableColumn<LadderScore> {
    const stopOf = (score: LadderScore): null | number =>
        minStopPoints(Math.max(...score.ladder), contractCap, pointValue);
    return {
        accessorFn: (r) => stopOf(r) ?? undefined,
        cell: ({ row }) => {
            const stop = stopOf(row.original);
            return (
                <span className="text-muted-foreground">
                    <ValueOrMissing
                        reason={MISSING_REASON.minStop}
                        value={stop === null ? null : `${stop.toFixed(1)} pt`}
                    />
                </span>
            );
        },
        header: 'Min stop',
        id: 'minStop',
        sortUndefined: 'last',
    };
}

function NumberField({
    label,
    max,
    onChange,
    value,
}: {
    label: string;
    max?: number;
    onChange: (value: number) => void;
    value: number;
}) {
    const id = useId();
    return (
        <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Input
                id={id}
                inputMode="numeric"
                max={max}
                onChange={(event) => {
                    const parsed = Number(event.target.value);
                    if (
                        Number.isSafeInteger(parsed) &&
                        (max === undefined || parsed <= max)
                    ) {
                        onChange(parsed);
                    }
                }}
                value={value}
            />
        </Field>
    );
}

function WithStandardError({
    standardError,
    value,
}: {
    standardError: null | string;
    value: string;
}) {
    return (
        <span>
            {value}
            {standardError !== null && (
                <span className="text-muted-foreground">
                    {' '}
                    ± {standardError}
                </span>
            )}
        </span>
    );
}
