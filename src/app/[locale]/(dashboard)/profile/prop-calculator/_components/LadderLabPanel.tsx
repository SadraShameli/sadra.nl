'use client';

import { Check, FlaskConical, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
    lazy,
    Suspense,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
} from 'react';
import { z } from 'zod';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import { ChartSize } from '~/components/ChartSkeleton';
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
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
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
import { readTypedNumber } from '~/lib/i18n/typedNumber';
import { useErrorText, useText } from '~/lib/i18n/useText';
import {
    ALL_INSTRUMENTS,
    type DayPolicy,
    DEFAULT_RUNG_SIZING,
    defaultLadderGridMax,
    evalContractLimit,
    INSTRUMENTS,
    InstrumentSymbol,
    type LadderGridConfig,
    type LadderGridLabels,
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
import { PlotPlaceholder } from './charts/PlotPlaceholder';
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
import {
    CalculatorObjectiveChip,
    CalculatorObjectiveNotes,
} from './ObjectiveChip';
import {
    ladderObjectiveStar,
    ladderRungPlacements,
    riskTableObjective,
} from './objectiveRanking';
import { RUNG_SIZING_OPTIONS } from './rungSizingLabels';
import { type ToolsText } from './ToolsText';
import { useLadderSearch } from './useLadderSearch';
import { ValueOrMissing } from './ValueOrMissing';

const LadderFrontierChartView = lazy(
    () => import('./charts/LadderFrontierChartView'),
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
const instrumentSymbolSchema = z.enum(InstrumentSymbol);
const rungSizingSchema = z.enum(RungSizing);

export default function LadderLabPanel({
    activePolicy,
    baseInputs,
    onApply,
}: LadderLabPanelProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const instrumentOptions: readonly {
        label: string;
        value: InstrumentSymbol | typeof INSTRUMENT_NOT_SET;
    }[] = [
        { label: t('ladderLab.noInstrument'), value: INSTRUMENT_NOT_SET },
        ...ALL_INSTRUMENTS.map((spec) => ({
            label: instrumentPointValueLabel(toolsText, spec),
            value: spec.symbol,
        })),
    ];
    const gridLabels = useMemo<LadderGridLabels>(
        () => ({
            lo: t('ladderLab.field.lo'),
            max: t('ladderLab.field.max'),
            slots: t('ladderLab.field.slots'),
            step: t('ladderLab.field.step'),
        }),
        [t],
    );
    const writeError = useErrorText();
    const chartText = useText('propToolPages.chart');
    const engineText = useText('propEngine');
    const {
        idleDayProbability,
        instrument: sizingInstrument,
        maxAttempts,
        plan,
        rebuyLagDays,
        stopPoints,
    } = baseInputs;
    const ignoredInputsNote = describeLadderIgnoredInputs(
        toolsText,
        engineText,
        {
            idleDayProbability,
            maxAttempts,
            rebuyLagDays,
        },
    );
    const cushion = plan.drawdown.amount;
    const positionSizing = resolvePositionSizing(sizingInstrument, stopPoints);
    const { ladderSlot } = useLabSlots();
    const { state: calculatorState } = useCalculatorInputs();
    const objectiveView = riskTableObjective(
        toolsText,
        engineText,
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
    const { cancel, run, runInputs, state } = useLadderSearch(gridLabels);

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
        () => labViewForSlot(toolsText, displayedSlot, currentInputs),
        [currentInputs, displayedSlot, toolsText],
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
        scored === null
            ? null
            : describeUnscorableLadderRun(toolsText, scored.result);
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
                    <span className="tabular-nums">
                        {ladderLabel(row.original.ladder)}
                        {row.original.ladder.join(',') === starKey && (
                            <span className="ml-1">★</span>
                        )}
                    </span>
                ),
                header: t('ladderLab.column.ladder'),
                id: 'ladder',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => ladderSum(r.ladder),
                cell: ({ row }) =>
                    format.currency(ladderSum(row.original.ladder)),
                header: t('ladderLab.column.sum'),
                id: 'sum',
            },
            {
                accessorFn: (r) => r.passRate,
                cell: ({ row }) => (
                    <WithStandardError
                        standardError={
                            row.original.passRateStandardError === 0
                                ? null
                                : format.percent(
                                      row.original.passRateStandardError,
                                      2,
                                  )
                        }
                        value={format.simulatedShare(
                            row.original.passRate,
                            row.original.trials,
                        )}
                    />
                ),
                header: t('column.evalPass'),
                id: 'pass',
            },
            {
                accessorFn: (r) => r.expectedDaysToFunded,
                cell: ({ row }) => (
                    <WithStandardError
                        standardError={format.number(
                            row.original.expectedDaysToFundedStandardError,
                            2,
                        )}
                        value={format.number(
                            row.original.expectedDaysToFunded,
                            1,
                        )}
                    />
                ),
                header: t('ladderLab.column.days'),
                id: 'days',
            },
            {
                accessorFn: (r) => r.costPerFunded,
                cell: ({ row }) => (
                    <WithStandardError
                        standardError={format.currency(
                            row.original.costPerFundedStandardError,
                            2,
                        )}
                        value={format.currency(row.original.costPerFunded)}
                    />
                ),
                header: t('ladderLab.column.cost'),
                id: 'cost',
            },
            ...(contractCap === null || pointValue === null
                ? []
                : [minStopColumn(toolsText, contractCap, pointValue)]),
            ...(labPositionSizing === null
                ? []
                : [contractsColumn(toolsText, labPositionSizing, contractCap)]),
            rowActionsColumn<LadderScore>({
                actionsOf: (row) =>
                    ladderRowActions(
                        toolsText,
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
            format,
            labPositionSizing,
            onApply,
            pointValue,
            setRungSizing,
            starKey,
            t,
            toolsText,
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
                                {ladderElapsedText(toolsText, state.progress)}
                            </span>
                            <Button
                                className="h-7 px-2.5 text-xs"
                                onClick={cancel}
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                {t('ladderLab.cancel')}
                            </Button>
                        </>
                    ) : (
                        <Button
                            className="h-7 px-2.5 text-xs"
                            onClick={() => run(currentInputs)}
                            size="sm"
                            type="button"
                        >
                            {t('ladderLab.run')}
                        </Button>
                    )
                }
                className="app-prop-calculator__ladder-lab"
                info={<LadderLabInfo />}
                title={t('ladderLab.title')}
                titleAs="h3"
            >
                {state.phase === LadderRunPhase.Running && (
                    <Progress
                        aria-label={t('ladderLab.progress')}
                        className="h-1.5"
                        value={ladderProgressPercent(state.progress)}
                    />
                )}

                <CalculatorObjectiveChip />

                <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
                    <NumberField
                        label={gridLabels.lo}
                        onChange={(value) => setGrid({ lo: value })}
                        value={lo}
                    />
                    <NumberField
                        label={gridLabels.max}
                        onChange={(value) => setGrid({ max: value })}
                        value={max}
                    />
                    <NumberField
                        label={gridLabels.step}
                        onChange={(value) => setGrid({ step: value })}
                        value={step}
                    />
                    <NumberField
                        label={gridLabels.slots}
                        max={MAX_LADDER_SLOTS}
                        onChange={(value) => setGrid({ slots: value })}
                        value={slots}
                    />
                    <NumberField
                        label={t('ladderLab.field.sims')}
                        onChange={(value) =>
                            setForm((current) => ({ ...current, sims: value }))
                        }
                        value={sims}
                    />
                    <Field>
                        <FieldLabel htmlFor="ladder-lab-instrument">
                            {t('column.instrument')}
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
                                        instrumentOptions.find(
                                            (option) =>
                                                option.value ===
                                                instrumentValue,
                                        )?.label
                                    }
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {instrumentOptions.map((option) => (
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
                            {t('dayStop.label')}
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
                            {t('rungSizing.title')}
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
                                    {t(`rungSizing.label.${rungSizing}`)}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {RUNG_SIZING_OPTIONS.map((option) => (
                                    <SelectItem key={option} value={option}>
                                        {t(`rungSizing.label.${option}`)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                </div>

                <InfoNote
                    info={t('ladderLab.applyInfo')}
                    infoTitle={t('ladderLab.applyInfoTitle')}
                >
                    {positionSizing === null
                        ? t('ladderLab.limitNotApplied')
                        : t('ladderLab.limitApplied', {
                              stop: format.exact(positionSizing.stopPoints),
                              symbol: positionSizing.instrument.symbol,
                          })}
                </InfoNote>

                {ignoredInputsNote !== null && (
                    <StatusRow
                        title={ignoredInputsNote}
                        tone={StatusTone.Warn}
                    />
                )}

                {isAliasingRisk && (
                    <StatusRow
                        detail={t('ladderLab.aliasingDetail')}
                        title={t('ladderLab.aliasingTitle', {
                            cushion: format.currency(cushion),
                            limit: format.currency(aliasingFrom),
                        })}
                        tone={StatusTone.Warn}
                    />
                )}

                {state.phase === LadderRunPhase.Failed && (
                    <Alert variant="destructive">
                        <AlertDescription>
                            {writeError(state.reason)}
                        </AlertDescription>
                    </Alert>
                )}

                {view.kind === LadderLabViewKind.Cancelled && (
                    <StatusRow title={view.notice} tone={StatusTone.Warn} />
                )}

                {scored === null &&
                    state.phase === LadderRunPhase.Idle &&
                    view.kind !== LadderLabViewKind.Cancelled && (
                        <EmptyState
                            description={t('ladderLab.emptyDescription')}
                            icon={FlaskConical}
                            title={t('ladderLab.emptyTitle')}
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
                            info={t('ladderLab.standardErrorsInfo')}
                            infoTitle={t('ladderLab.standardErrors')}
                        >
                            {t('ladderLab.scored', {
                                aliases: String(
                                    scored.result.droppedAliasCount,
                                ),
                                grid: String(scored.result.gridSize),
                                scored: String(scored.result.laddersScored),
                                seconds: format.number(
                                    scored.slot.result.progress.elapsedMs /
                                        1000,
                                    1,
                                ),
                            })}
                        </InfoNote>

                        {unscorableNote !== null && (
                            <StatusRow
                                title={unscorableNote}
                                tone={StatusTone.Warn}
                            />
                        )}

                        <div className="flex flex-col gap-2">
                            <PanelSubheading as="h4">
                                {t('ladderLab.frontier')}
                            </PanelSubheading>
                            <Suspense
                                fallback={
                                    <PlotPlaceholder
                                        size={ChartSize.Compact}
                                        xAxisLabel={chartText.t(
                                            'axis.daysToFunded',
                                        )}
                                        yAxisLabel={chartText.t(
                                            'axis.costPerFunded',
                                        )}
                                    />
                                }
                            >
                                <LadderFrontierChartView
                                    frontier={scored.result.frontier}
                                />
                            </Suspense>
                        </div>

                        <div className="flex flex-col gap-2">
                            <PanelSubheading as="h4">
                                {t('ladderLab.ranked', {
                                    count: String(rows.length),
                                })}
                            </PanelSubheading>
                            <p className="text-xs text-muted-foreground">
                                {ladderStarText(
                                    toolsText,
                                    objectiveView.effective,
                                )}
                                {labPositionSizing === null
                                    ? ''
                                    : ` ${t('ladderLab.contractsNote')}`}
                            </p>
                            <DataTable<LadderScore>
                                className="app-prop-calculator__ladder-table tabular-nums"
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
                                kind={DataTableKind.Comparison}
                                rowId={(r) => r.ladder.join(',')}
                            />
                        </div>
                    </div>
                )}

                <CalculatorObjectiveNotes />
            </ToolPanel>
        </div>
    );
}

function contractsColumn(
    { format, t }: ToolsText,
    positionSizing: NonNullable<ReturnType<typeof resolvePositionSizing>>,
    contractCap: null | number,
): DataTableColumn<LadderScore> {
    return {
        accessorFn: (r) =>
            ladderRungPlacements(r.ladder, positionSizing, contractCap)
                ?.map((placement) => placement.contracts)
                .join(' / '),
        cell: ({ row }) => {
            const placements =
                ladderRungPlacements(
                    row.original.ladder,
                    positionSizing,
                    contractCap,
                ) ?? [];
            return (
                <span className="text-muted-foreground">
                    {t('ladderLab.contractsPlaced', {
                        contracts: placements
                            .map((placement) => placement.contracts)
                            .join(' / '),
                        risks: placements
                            .map((placement) =>
                                format.currency(placement.placedRisk),
                            )
                            .join(' / '),
                    })}
                </span>
            );
        },
        header: t('ladderLab.column.contracts'),
        id: 'contracts',
    };
}

function ladderElapsedText(
    { format, t }: ToolsText,
    { completed, elapsedMs, etaMs, total }: LadderProgress,
): string {
    const elapsed = {
        completed: String(completed),
        seconds: format.number(elapsedMs / 1000, 0),
        total: String(total),
    };
    return etaMs === null
        ? t('ladderLab.elapsed', elapsed)
        : t('ladderLab.elapsedWithRemaining', {
              ...elapsed,
              remaining: format.number(etaMs / 1000, 0),
          });
}

function ladderLabel(ladder: readonly number[]): string {
    return ladder.join(' / ');
}

function LadderLabInfo() {
    const t = useTranslations('propTools');
    return (
        <>
            {t('ladderLab.info')}
            {RUNG_SIZING_OPTIONS.map((option) => (
                <span className="mt-1 block" key={option}>
                    {t('ladderLab.rungOutcome', {
                        label: t(`rungSizing.label.${option}`),
                        outcome: t(`rungSizing.outcome.${option}`),
                    })}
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
    { t }: ToolsText,
    action: LadderRowAction,
    onApply: (policy: DayPolicy, rungSizing: RungSizing) => void,
    onClear: () => void,
): RowAction[] {
    if (action.kind === LadderRowActionKind.Clear) {
        return [
            {
                icon: X,
                kind: RowActionKind.Select,
                label: t('ladderLab.clear'),
                onSelect: onClear,
            },
        ];
    }
    return [
        {
            icon: Check,
            isDisabled: action.kind === LadderRowActionKind.Unavailable,
            kind: RowActionKind.Select,
            label: t('ladderLab.apply'),
            onSelect: () => {
                if (action.kind === LadderRowActionKind.Apply) {
                    onApply(action.policy, action.rungSizing);
                }
            },
        },
    ];
}

function ladderStarText({ t }: ToolsText, objective: SizingObjective): string {
    switch (objective) {
        case SizingObjective.CycleCash: {
            return t('ladderLab.star.cost');
        }
        case SizingObjective.MonthlyNet:
        case SizingObjective.RuinFirst: {
            return t('ladderLab.star.speed');
        }
    }
}

function minStopColumn(
    { format, t }: ToolsText,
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
                        reason={t('missingReason.minStop')}
                        value={
                            stop === null
                                ? null
                                : t('ladderLab.points', {
                                      points: format.number(stop, 1),
                                  })
                        }
                    />
                </span>
            );
        },
        header: t('ladderLab.column.minStop'),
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
    const locale = useLocale();
    return (
        <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Input
                id={id}
                inputMode="numeric"
                max={max}
                onChange={(event) => {
                    const parsed = Number(
                        readTypedNumber(locale, event.target.value),
                    );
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
