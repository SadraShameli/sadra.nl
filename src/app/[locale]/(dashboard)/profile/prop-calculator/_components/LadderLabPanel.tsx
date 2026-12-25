'use client';

import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { z } from 'zod';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import { ChartSize } from '~/components/ChartSkeleton';
import { LabelWithInfo } from '~/components/LabelWithInfo';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import {
    DataTableAlign,
    DataTableCardPriority,
    DataTableColumnKind,
} from '~/components/ui/data-table.features';
import { Field, FieldLabel, FieldRow } from '~/components/ui/field';
import InfoPopover from '~/components/ui/info-popover';
import { Progress } from '~/components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { WarningNote } from '~/components/WarningNote';
import { useErrorText, useLocaleFormat, useText } from '~/lib/i18n/useText';
import {
    type DayPolicy,
    DEFAULT_RUNG_SIZING,
    defaultLadderGridMax,
    evalContractLimit,
    INSTRUMENTS,
    type LadderGridLabels,
    type LadderScore,
    ladderSum,
    minStopPoints,
    resolvePositionSizing,
    RungSizing,
    type SimInputs,
} from '~/lib/prop-calculator';

import { useCalculatorActions, useLabSlots } from './CalculatorProvider';
import { PlotPlaceholder } from './charts/PlotPlaceholder';
import { CheckedField } from './CheckedField';
import DayStopRulePicker from './DayStopRulePicker';
import { InstrumentSelect } from './InstrumentSelect';
import {
    LadderField,
    ladderFieldErrors,
    ladderFieldNumber,
    ladderFieldTexts,
    withLadderFieldNumber,
} from './ladderFields';
import { type LadderGroup, ladderGroupsOf } from './ladderGroups';
import { describeLadderIgnoredInputs } from './ladderIgnoredInputs';
import {
    displayedLadderSlot,
    initialLadderLabForm,
    isActiveLadderRow,
    labViewForSlot,
    type LadderLabView,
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
import { ladderRungPlacements } from './objectiveRanking';
import { RUNG_SIZING_OPTIONS } from './rungSizingLabels';
import { shownMargin } from './shownMargin';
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

const FIELD_ID_PREFIX = 'ladder-lab';
const MOST_LISTED_LADDERS = 20;
const NUMBER_FIELDS = [
    LadderField.Lowest,
    LadderField.Highest,
    LadderField.Step,
    LadderField.Slots,
    LadderField.Simulations,
] as const;
const MAIN_NUMBER = {
    cardPriority: DataTableCardPriority.Main,
    kind: DataTableColumnKind.Number,
} as const;
const rungSizingSchema = z.enum(RungSizing);

export default function LadderLabPanel({
    activePolicy,
    baseInputs,
    onApply,
}: LadderLabPanelProperties) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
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
    const pagesText = useText('propToolPages');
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
    const { setRungSizing, writeLadderSlot } = useCalculatorActions();
    const activeRungSizing = baseInputs.rungSizing ?? DEFAULT_RUNG_SIZING;
    const [form, setForm] = useState<LadderLabForm>(() =>
        initialLadderLabForm(ladderSlot, cushion, activeRungSizing),
    );
    const [fieldTexts, setFieldTexts] = useState(() => ladderFieldTexts(form));
    const [isStopRuleValid, setIsStopRuleValid] = useState(true);
    const fieldErrors = ladderFieldErrors(toolsText, pagesText, fieldTexts);
    const resultsReference = useRef<HTMLDivElement>(null);
    const {
        displayInstrument: instrument,
        grid: { max },
        rungSizing,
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

    function changeField(field: LadderField, text: string) {
        setFieldTexts((current) => ({ ...current, [field]: text }));
        const value = ladderFieldNumber(field, text);
        if (value !== null) {
            setForm((current) => withLadderFieldNumber(current, field, value));
        }
    }

    function calculate() {
        const wrong = NUMBER_FIELDS.find(
            (field) => fieldErrors[field] !== undefined,
        );
        if (wrong !== undefined) {
            document.querySelector<HTMLElement>(`#${fieldId(wrong)}`)?.focus();
            return;
        }
        if (isStopRuleValid) run(currentInputs);
    }

    function showResults() {
        resultsReference.current?.scrollIntoView({ block: 'start' });
        resultsReference.current?.focus({ preventScroll: true });
    }

    const aliasingFrom = defaultLadderGridMax(cushion);
    const instrumentSpec = instrument === '' ? null : INSTRUMENTS[instrument];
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
    const rows = useMemo(
        () => (scored === null ? [] : ladderGroupsOf(scored.result)),
        [scored],
    );

    const columns = useMemo<DataTableColumn<LadderGroup>[]>(
        () => [
            {
                accessorFn: ({ scores }) =>
                    scores.map(({ ladder }) => ladderLabel(ladder)).join('; '),
                cell: ({ row }) => <LadderCell group={row.original} />,
                header: t('ladderLab.column.ladder'),
                id: 'ladder',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: ({ score }) => score.expectedDaysToFunded,
                cell: ({ row }) => {
                    const { score } = row.original;
                    return (
                        <WithStandardError
                            standardError={format.number(
                                score.expectedDaysToFundedStandardError,
                                2,
                            )}
                            value={format.number(score.expectedDaysToFunded, 1)}
                        />
                    );
                },
                header: t('ladderLab.column.days'),
                id: 'days',
                meta: MAIN_NUMBER,
            },
            {
                accessorFn: ({ score }) => score.costPerFunded,
                cell: ({ row }) => {
                    const { score } = row.original;
                    return (
                        <WithStandardError
                            standardError={format.currency(
                                score.costPerFundedStandardError,
                            )}
                            value={format.currency(score.costPerFunded)}
                        />
                    );
                },
                header: t('ladderLab.column.cost'),
                id: 'cost',
                meta: MAIN_NUMBER,
            },
            {
                accessorFn: ({ score }) => score.passRate,
                cell: ({ row }) => {
                    const { score } = row.original;
                    return (
                        <WithStandardError
                            standardError={
                                score.passRateStandardError === 0
                                    ? null
                                    : format.percent(
                                          score.passRateStandardError,
                                      )
                            }
                            value={format.simulatedShare(
                                score.passRate,
                                score.trials,
                            )}
                        />
                    );
                },
                header: t('column.evalPass'),
                id: 'pass',
                meta: { kind: DataTableColumnKind.Number },
            },
            {
                accessorFn: ({ score }) => ladderSum(score.ladder),
                cell: ({ row }) =>
                    format.currency(ladderSum(row.original.score.ladder)),
                header: t('ladderLab.column.sum'),
                id: 'sum',
                meta: { kind: DataTableColumnKind.Number },
            },
            ...(contractCap === null || pointValue === null
                ? []
                : [minStopColumn(toolsText, contractCap, pointValue)]),
            ...(labPositionSizing === null
                ? []
                : [contractsColumn(toolsText, labPositionSizing, contractCap)]),
            {
                cell: ({ row: { original: group } }) => (
                    <LadderUseButton
                        action={ladderRowAction(
                            view,
                            activeScoreOf(
                                view,
                                group,
                                activePolicy,
                                activeRungSizing,
                            ) ?? group.score,
                            activePolicy,
                            activeRungSizing,
                        )}
                        ladder={ladderLabel(group.score.ladder)}
                        onApply={(policy, sizing) => {
                            onApply(policy);
                            setRungSizing(sizing);
                        }}
                        onClear={() => onApply(null)}
                    />
                ),
                enableSorting: false,
                header: t('ladderLab.column.use'),
                id: 'use',
                meta: {
                    align: DataTableAlign.End,
                    cardPriority: DataTableCardPriority.Detail,
                },
            },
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
            t,
            toolsText,
            view,
        ],
    );
    const fieldLabels: Readonly<Record<LadderField, string>> = {
        ...gridLabels,
        [LadderField.Simulations]: t('ladderLab.field.sims'),
    };

    return (
        <div
            className={`flex flex-col gap-6 ${HEADER_SCROLL_MARGIN}`}
            id="ladder-lab"
        >
            <ToolPanel
                className="app-prop-calculator__ladder-lab"
                info={t('ladderLab.info')}
                title={t('ladderLab.title')}
                titleAs="h3"
            >
                <FieldRow className="md:grid-cols-2 xl:grid-cols-4" columns={4}>
                    {NUMBER_FIELDS.map((field) => (
                        <CheckedField
                            error={fieldErrors[field]}
                            id={fieldId(field)}
                            isWhole
                            key={field}
                            label={fieldLabels[field]}
                            onTextChange={(text) => changeField(field, text)}
                            text={fieldTexts[field]}
                        />
                    ))}
                    <Field>
                        <LabelWithInfo
                            htmlFor="ladder-lab-instrument"
                            info={t('ladderLab.instrumentInfo')}
                            label={t('column.instrument')}
                        />
                        <InstrumentSelect
                            id="ladder-lab-instrument"
                            instrument={instrument === '' ? null : instrument}
                            noneLabel={t('ladderLab.noInstrument')}
                            onInstrumentChange={(next) =>
                                setForm((current) => ({
                                    ...current,
                                    displayInstrument: next ?? '',
                                }))
                            }
                        />
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="ladder-day-stop-rule">
                            {t('dayStop.label')}
                        </FieldLabel>
                        <DayStopRulePicker
                            id="ladder-day-stop-rule"
                            onChange={(value) => {
                                setIsStopRuleValid(true);
                                setForm((current) => ({
                                    ...current,
                                    stopRule: value,
                                }));
                            }}
                            onInvalid={() => setIsStopRuleValid(false)}
                            value={stopRule}
                        />
                    </Field>
                    <Field>
                        <LabelWithInfo
                            htmlFor="ladder-rung-sizing"
                            info={<RungSizingInfo />}
                            label={t('ladderLab.field.rungSizing')}
                        />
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
                </FieldRow>

                <p className="m-0 text-sm text-pretty text-ink-muted">
                    {positionSizing === null
                        ? t(
                              sizingInstrument === undefined
                                  ? 'ladderLab.limitNotApplied'
                                  : 'ladderLab.limitNeedsStop',
                          )
                        : t('ladderLab.limitApplied', {
                              stop: format.exact(positionSizing.stopPoints),
                              symbol: positionSizing.instrument.symbol,
                          })}
                </p>

                {ignoredInputsNote !== null && (
                    <StatusRow
                        title={ignoredInputsNote}
                        tone={StatusTone.Neutral}
                    />
                )}

                {max > aliasingFrom && (
                    <StatusRow
                        title={t('ladderLab.aliasing', {
                            cushion: format.currency(cushion),
                            limit: format.currency(aliasingFrom),
                        })}
                        tone={StatusTone.Neutral}
                    />
                )}

                {state.phase === LadderRunPhase.Failed && (
                    <Alert variant="destructive">
                        <AlertDescription>
                            {writeError(state.reason)}
                        </AlertDescription>
                    </Alert>
                )}

                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
                    <div
                        className="flex min-h-10 min-w-0 flex-1 flex-col justify-center gap-2 text-sm text-ink-muted"
                        role="status"
                    >
                        <LadderRunStatus
                            onShowResults={showResults}
                            state={state}
                            view={view}
                        />
                    </div>
                    {state.phase === LadderRunPhase.Running ? (
                        <Button
                            className="md:min-w-40"
                            onClick={cancel}
                            type="button"
                            variant="outline"
                        >
                            {t('ladderLab.cancel')}
                        </Button>
                    ) : (
                        <Button
                            className="md:min-w-40"
                            onClick={calculate}
                            type="button"
                        >
                            {t('ladderLab.run')}
                        </Button>
                    )}
                </div>
            </ToolPanel>
            {scored && (
                <>
                    <ToolPanel
                        className={`app-prop-calculator__ladder-results outline-none ${HEADER_SCROLL_MARGIN}`}
                        description={t('ladderLab.rankedNote')}
                        info={t('ladderLab.standardErrorsInfo')}
                        ref={resultsReference}
                        tabIndex={-1}
                        title={t('ladderLab.ranked')}
                        titleAs="h3"
                    >
                        {unscorableNote !== null && (
                            <StatusRow
                                title={unscorableNote}
                                tone={
                                    rows.length === 0
                                        ? StatusTone.Warn
                                        : StatusTone.Neutral
                                }
                            />
                        )}
                        <DataTable<LadderGroup>
                            className="app-prop-calculator__ladder-table"
                            columns={columns}
                            data={rows}
                            emptyMessage={t('ladderLab.noLadders')}
                            filterPlaceholder={t('ladderLab.searchLadders')}
                            initialSorting={[{ desc: false, id: 'days' }]}
                            isCurrentRow={(group) =>
                                activeScoreOf(
                                    view,
                                    group,
                                    activePolicy,
                                    activeRungSizing,
                                ) !== undefined
                            }
                            kind={DataTableKind.Comparison}
                            rowId={({ score }) => score.ladder.join(',')}
                        />
                    </ToolPanel>
                    <ToolPanel
                        description={t('ladderLab.frontierNote')}
                        title={t('ladderLab.frontier')}
                        titleAs="h3"
                    >
                        <Suspense
                            fallback={
                                <PlotPlaceholder
                                    size={ChartSize.Compact}
                                    xAxisLabel={pagesText.t(
                                        'chart.axis.daysToFunded',
                                    )}
                                    yAxisLabel={pagesText.t(
                                        'chart.axis.costPerFunded',
                                    )}
                                />
                            }
                        >
                            <LadderFrontierChartView
                                frontier={scored.result.frontier}
                            />
                        </Suspense>
                    </ToolPanel>
                </>
            )}
        </div>
    );
}

function activeScoreOf(
    view: LadderLabView,
    { scores }: LadderGroup,
    activePolicy: DayPolicy | null,
    activeRungSizing: RungSizing,
): LadderScore | undefined {
    return scores.find((score) =>
        isActiveLadderRow(view, score, activePolicy, activeRungSizing),
    );
}

function contractsColumn(
    { format, t }: ToolsText,
    positionSizing: NonNullable<ReturnType<typeof resolvePositionSizing>>,
    contractCap: null | number,
): DataTableColumn<LadderGroup> {
    return {
        accessorFn: ({ score }) =>
            ladderRungPlacements(score.ladder, positionSizing, contractCap)
                ?.map((placement) => placement.contracts)
                .join(' / '),
        cell: ({ row }) => {
            const placements =
                ladderRungPlacements(
                    row.original.score.ladder,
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
        meta: { isLongText: true },
    };
}

function fieldId(field: LadderField): string {
    return `${FIELD_ID_PREFIX}-${field}`;
}

function LadderCell({ group }: { readonly group: LadderGroup }) {
    const { t } = useText('propTools');
    const others = group.scores.slice(1);
    const listed = others.slice(0, MOST_LISTED_LADDERS);
    const unlistedCount = others.length - listed.length;
    return (
        <span className="flex flex-col gap-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                {ladderLabel(group.score.ladder)}
                {group.isFastest && <Badge>{t('ladderLab.fastest')}</Badge>}
                {group.isCheapest && <Badge>{t('ladderLab.cheapest')}</Badge>}
            </span>
            {others.length > 0 && (
                <span className="flex items-center gap-1.5 text-xs font-normal whitespace-nowrap text-ink-muted">
                    {t('ladderLab.sameResult', { count: others.length })}
                    <InfoPopover title={t('ladderLab.sameResultTitle')}>
                        <span className="flex flex-col tabular-nums">
                            {listed.map(({ ladder }) => (
                                <span key={ladderLabel(ladder)}>
                                    {ladderLabel(ladder)}
                                </span>
                            ))}
                            {unlistedCount > 0 && (
                                <span>
                                    {t('ladderLab.andMore', {
                                        count: unlistedCount,
                                    })}
                                </span>
                            )}
                        </span>
                    </InfoPopover>
                </span>
            )}
        </span>
    );
}

function ladderLabel(ladder: readonly number[]): string {
    return ladder.join(' / ');
}

function ladderProgressPercent(progress: LadderProgress): number {
    return progress.total === 0
        ? 0
        : Math.round((progress.completed / progress.total) * 100);
}

function ladderProgressText(
    { format, t }: ToolsText,
    { completed, etaMs, total }: LadderProgress,
): string {
    const counts = {
        completed: format.count(completed),
        total: format.count(total),
    };
    return etaMs === null
        ? t('ladderLab.elapsed', counts)
        : t('ladderLab.elapsedWithRemaining', {
              ...counts,
              remaining: format.number(etaMs / 1000, 0),
          });
}

function LadderRunStatus({
    onShowResults,
    state,
    view,
}: {
    readonly onShowResults: () => void;
    readonly state: LadderSearchState;
    readonly view: LadderLabView;
}) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    if (state.phase === LadderRunPhase.Running) {
        return (
            <>
                <span className="tabular-nums">
                    {ladderProgressText(toolsText, state.progress)}
                </span>
                <Progress
                    aria-label={t('ladderLab.progress')}
                    value={ladderProgressPercent(state.progress)}
                />
            </>
        );
    }
    switch (view.kind) {
        case LadderLabViewKind.Cancelled:
        case LadderLabViewKind.InputsChanged: {
            return <WarningNote>{view.notice}</WarningNote>;
        }
        case LadderLabViewKind.Empty: {
            return state.phase === LadderRunPhase.Failed
                ? null
                : t('ladderLab.empty');
        }
        case LadderLabViewKind.Restored: {
            return (
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {t('ladderLab.scored', {
                        scored: format.count(view.result.laddersScored),
                        seconds: format.number(
                            view.slot.result.progress.elapsedMs / 1000,
                            1,
                        ),
                    })}
                    <Button
                        className="h-auto p-0"
                        onClick={onShowResults}
                        type="button"
                        variant="link"
                    >
                        {t('ladderLab.showResults')}
                    </Button>
                </span>
            );
        }
    }
}

function LadderUseButton({
    action,
    ladder,
    onApply,
    onClear,
}: {
    readonly action: LadderRowAction;
    readonly ladder: string;
    readonly onApply: (policy: DayPolicy, rungSizing: RungSizing) => void;
    readonly onClear: () => void;
}) {
    const { t } = useText('propTools');
    const isInUse = action.kind === LadderRowActionKind.Clear;
    const label = t(isInUse ? 'ladderLab.clear' : 'ladderLab.apply');
    return (
        <Button
            aria-label={`${label}: ${ladder}`}
            disabled={action.kind === LadderRowActionKind.Unavailable}
            onClick={() => {
                if (action.kind === LadderRowActionKind.Apply) {
                    onApply(action.policy, action.rungSizing);
                }
                if (isInUse) onClear();
            }}
            size="sm"
            type="button"
            variant="outline"
        >
            {label}
        </Button>
    );
}

function minStopColumn(
    { format, t }: ToolsText,
    contractCap: number,
    pointValue: number,
): DataTableColumn<LadderGroup> {
    const stopOf = (score: LadderScore): null | number =>
        minStopPoints(Math.max(...score.ladder), contractCap, pointValue);
    return {
        accessorFn: ({ score }) => stopOf(score) ?? undefined,
        cell: ({ row }) => {
            const stop = stopOf(row.original.score);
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
        meta: { kind: DataTableColumnKind.Number },
    };
}

function RungSizingInfo() {
    const { t } = useText('propTools');
    return (
        <span className="flex flex-col gap-2">
            {RUNG_SIZING_OPTIONS.map((option) => (
                <span key={option}>
                    {t('ladderLab.rungOutcome', {
                        label: t(`rungSizing.label.${option}`),
                        outcome: t(`rungSizing.outcome.${option}`),
                    })}
                </span>
            ))}
            <span>{t('ladderLab.applyInfo')}</span>
        </span>
    );
}

function WithStandardError({
    standardError,
    value,
}: {
    standardError: null | string;
    value: string;
}) {
    const margin = shownMargin(useLocaleFormat(), standardError);
    return (
        <span className="whitespace-nowrap">
            {value}
            {margin !== null && (
                <span className="text-muted-foreground"> ± {margin}</span>
            )}
        </span>
    );
}
