'use client';

import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { InfoNote } from '~/components/InfoNote';
import { MissingValue } from '~/components/MissingValue';
import {
    editRowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { DataTableColumnsMenuPlace } from '~/components/ui/data-table-columns-menu';
import {
    DataTableCardPriority,
    DataTableColumnKind,
    type DataTableColumnMeta,
} from '~/components/ui/data-table.features';
import { Dialog } from '~/components/ui/dialog';
import { SkeletonText } from '~/components/ui/skeleton';
import { useErrorText, useLocaleFormat, useText } from '~/lib/i18n/useText';
import {
    CorrelationMode,
    LiveTransferContinuationKind,
    type Plan,
    type RungSizing,
} from '~/lib/prop-calculator';
import {
    EconomicsDisclosure,
    economicsReasonText,
} from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import {
    liveTransferContinuationNotes,
    liveTransferContinuationText,
    liveTransferHazardPercentText,
    liveTransferNoteText,
} from '~/lib/prop-calculator/simulator';
import { MAX_LAB_SCENARIOS } from '~/lib/schemas/url';

import { nextLabScenario } from './calculatorReducer';
import { DayStopRuleStyle, describeDayStopRule } from './describeDayStopRule';
import { labVerdictOf } from './lab/labVerdict';
import { LabVerdictLines } from './lab/LabVerdictLines';
import { LabScenarioDialog } from './LabScenarioDialog';
import { labScenarioLabel } from './labScenarioLabel';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import { type ToolsText } from './ToolsText';
import { type LabLinkOutcome, LabLinkStatus, type LabScenario } from './types';
import { type LabResult, useLabSimulation } from './useLabSimulation';

const HIDDEN_AT_FIRST = {
    accts: false,
    'day-stop': false,
    groups: false,
    instrument: false,
    mode: false,
    p1: false,
    'p1-survive': false,
    pall: false,
    'pall-survive': false,
    phalf: false,
    risk: false,
    rr: false,
    'stop-points': false,
    streak: false,
    theo: false,
    tpd: false,
    trades: false,
    wr: false,
};

const NUMBER_META: DataTableColumnMeta = {
    cardPriority: DataTableCardPriority.Detail,
    kind: DataTableColumnKind.Number,
};

const DETAIL_META: DataTableColumnMeta = {
    cardPriority: DataTableCardPriority.Detail,
};

const MAIN_META: DataTableColumnMeta = {
    ...NUMBER_META,
    cardPriority: DataTableCardPriority.Main,
};

const NO_BREAK_SPACE = '\u{A0}';

interface LabScenarioEdit {
    isNew: boolean;
    scenario: LabScenario;
}

interface ResultColumn {
    readonly header: string;
    readonly id: string;
    readonly meta?: DataTableColumnMeta;
    readonly text: (value: number) => string;
    readonly valueOf: (result: LabResult) => number | undefined;
}

interface StrategyLabPanelProperties {
    activationDiscountPercent: number;
    commissionPerRoundTrip: number;
    evalDiscountPercent: number;
    fundedHorizonDays: number;
    idleDayProbability?: number;
    labLink: LabLinkOutcome;
    linkActivationDiscount: boolean;
    liveTransferHazard?: number;
    maxEvalDays: number;
    minRetainedCushion: number | undefined;
    monthlySubscriptionDiscountPercent: number;
    onAdd: (scenario: LabScenario) => void;
    onRemove: (id: string) => void;
    onReset: () => void;
    onUpdate: (id: string, patch: Partial<LabScenario>) => void;
    payoutRequestSize: number | undefined;
    plan: Plan;
    resetDiscountPercent: number;
    rungSizing: RungSizing | undefined;
    scenarios: LabScenario[];
    seed: number;
}

interface StrategyLabRow {
    isComputing: boolean;
    isVerdict: boolean;
    onlyOne: boolean;
    result: LabResult | undefined;
    scenario: LabScenario;
}

export default function StrategyLabPanel({
    activationDiscountPercent,
    commissionPerRoundTrip,
    evalDiscountPercent,
    fundedHorizonDays,
    idleDayProbability,
    labLink,
    linkActivationDiscount,
    liveTransferHazard,
    maxEvalDays,
    minRetainedCushion,
    monthlySubscriptionDiscountPercent,
    onAdd,
    onRemove,
    onReset,
    onUpdate,
    payoutRequestSize,
    plan,
    resetDiscountPercent,
    rungSizing,
    scenarios,
    seed,
}: StrategyLabPanelProperties) {
    const toolsText = useText('propTools');
    const { t } = toolsText;
    const writeError = useErrorText();
    const engineText = useText('propEngine');
    const { error, pending, refused, results } = useLabSimulation({
        activationDiscountPercent,
        commissionPerRoundTrip,
        discountPercent: evalDiscountPercent,
        fundedHorizonDays,
        idleDayProbability,
        linkActivationDiscount,
        liveTransferHazard,
        maxEvalDays,
        minRetainedCushion,
        monthlySubscriptionDiscountPercent,
        payoutRequestSize,
        plan,
        resetDiscountPercent,
        rungSizing,
        scenarios,
        seed,
    });
    const isHazardPriced =
        liveTransferHazard !== undefined && liveTransferHazard > 0;
    const refusedIds = new Set(refused.map((refusal) => refusal.item.id));
    const isAwaitingResult = (id: string) =>
        error === null && !refusedIds.has(id) && !results.has(id);

    const verdict = useMemo(
        () => labVerdictOf(scenarios, results),
        [results, scenarios],
    );
    const poolingGap = results
        .values()
        .map((result) => result.lifetimeCapPoolingGap)
        .find((gap) => gap !== null);
    const [editing, setEditing] = useState<LabScenarioEdit | null>(null);
    const [columnsPlace, setColumnsPlace] = useState<HTMLElement | null>(null);

    return (
        <ToolPanel
            actions={
                <>
                    <DataTableColumnsMenuPlace ref={setColumnsPlace} />
                    <Button onClick={onReset} size="sm" variant="outline">
                        <RotateCcw />
                        {t('lab.reset')}
                    </Button>
                    <Button
                        disabled={scenarios.length >= MAX_LAB_SCENARIOS}
                        onClick={() =>
                            setEditing({
                                isNew: true,
                                scenario: nextLabScenario(toolsText, scenarios),
                            })
                        }
                        size="sm"
                    >
                        <Plus />
                        {t('lab.add')}
                    </Button>
                </>
            }
            className="app-prop-calculator__strategy-lab"
            info={t('lab.info', {
                approximation: engineText.t(
                    `economics.disclosure.${EconomicsDisclosure.RandomWalkApproximation}`,
                ),
            })}
            isComputing={pending}
            title={t('lab.title')}
            titleAs="h3"
        >
            {labLink.status === LabLinkStatus.Rejected && (
                <Alert variant="destructive">
                    <AlertDescription>
                        {t('linkNotice.lab', {
                            issue: writeError(labLink.issue),
                        })}
                    </AlertDescription>
                </Alert>
            )}
            {refused.map((refusal) => (
                <SimulationFailureNotice
                    key={refusal.item.id}
                    message={t('notSimulated', {
                        issue: writeError(refusal.issue),
                        label: labScenarioLabel(toolsText, refusal.item.label),
                    })}
                />
            ))}
            <SimulationFailureNotice message={error} />
            {poolingGap !== undefined && (
                <SimulationFailureNotice
                    message={t('lab.lifetimeCapPooled', {
                        cap: toolsText.format.currency(poolingGap),
                        plan: toolsText.format.planName(plan.label),
                    })}
                />
            )}
            {isHazardPriced && (
                <InfoNote
                    info={
                        <>
                            <p>
                                {t('lab.hazardInfo', {
                                    concludingPayout: engineText.t(
                                        'simulator.liveTransfer.concludingPayout',
                                    ),
                                })}
                            </p>
                            {hazardContinuationNotes(
                                engineText,
                                results.values(),
                                plan,
                            ).map((note) => (
                                <p key={note}>{note}</p>
                            ))}
                        </>
                    }
                    infoTitle={t('lab.hazardTitle')}
                >
                    {t('lab.hazardNote', {
                        percent: liveTransferHazardPercentText(
                            engineText,
                            liveTransferHazard,
                        ),
                    })}
                </InfoNote>
            )}
            {(verdict !== null || pending) && (
                <LabVerdictLines
                    label={labScenarioLabel(
                        toolsText,
                        (verdict?.scenario ?? scenarios[0])?.label ?? '',
                    )}
                    verdict={verdict}
                />
            )}
            <StrategyLabTable
                columnsPlace={columnsPlace}
                isHazardPriced={isHazardPriced}
                onEdit={(scenario) => setEditing({ isNew: false, scenario })}
                onRemove={onRemove}
                rows={scenarios.map((sc) => ({
                    isComputing: isAwaitingResult(sc.id),
                    isVerdict: verdict?.scenario.id === sc.id,
                    onlyOne: scenarios.length <= 1,
                    result: results.get(sc.id),
                    scenario: sc,
                }))}
            />

            <Dialog
                onOpenChange={(isOpen) => {
                    if (!isOpen) setEditing(null);
                }}
                open={editing !== null}
            >
                {editing !== null && (
                    <LabScenarioDialog
                        initial={editing.scenario}
                        key={editing.scenario.id}
                        onCancel={() => setEditing(null)}
                        onSubmit={(scenario) => {
                            if (editing.isNew) {
                                onAdd(scenario);
                            } else {
                                onUpdate(scenario.id, scenario);
                            }
                            setEditing(null);
                        }}
                        submitLabel={t(
                            editing.isNew ? 'lab.addSubmit' : 'lab.save',
                        )}
                        title={t(editing.isNew ? 'lab.add' : 'lab.edit')}
                    />
                )}
            </Dialog>
        </ToolPanel>
    );
}

function hazardColumns(
    toolsText: ToolsText,
): DataTableColumn<StrategyLabRow>[] {
    const { format, t } = toolsText;
    return [
        resultColumn({
            header: t('lab.column.expectedMonthlyNoTransfer'),
            id: 'monthly-no-transfer',
            text: (value) => format.currency(value),
            valueOf: (result) => result.noTransferMonthlyNet ?? undefined,
        }),
        shareColumn(toolsText, {
            header: t('lab.column.sentLive'),
            id: 'sent-live',
            valueOf: (result) => result.liveTransferProbability,
        }),
    ];
}

function hazardContinuationNotes(
    engineText: EngineText,
    results: Iterable<LabResult>,
    plan: Plan,
): string[] {
    const kinds = new Set<LiveTransferContinuationKind>();
    for (const result of results) kinds.add(result.liveTransferContinuation);
    const notes = Object.values(LiveTransferContinuationKind)
        .flatMap((kind) =>
            kinds.has(kind)
                ? [
                      liveTransferContinuationText(engineText, kind),
                      ...liveTransferContinuationNotes(plan, kind).map((note) =>
                          liveTransferNoteText(engineText, note),
                      ),
                  ]
                : [],
        )
        .filter((note) => note !== '');
    return [...new Set(notes)];
}

function isOneOutcome({ accounts, correlation }: LabScenario): boolean {
    return accounts === 1 || correlation === CorrelationMode.Copy;
}

function jointShareColumn(
    toolsText: ToolsText,
    {
        meta,
        ...column
    }: Omit<ResultColumn, 'text'> & { readonly meta?: DataTableColumnMeta },
): DataTableColumn<StrategyLabRow> {
    const { t } = toolsText;
    return {
        ...shareColumn(toolsText, { ...column, meta }),
        accessorFn: ({ result, scenario }) =>
            result === undefined || isOneOutcome(scenario)
                ? undefined
                : column.valueOf(result),
        cell: ({ row }) =>
            isOneOutcome(row.original.scenario) ? (
                <MissingValue reason={t('lab.oneOutcome')} />
            ) : (
                <ShareCell row={row.original} valueOf={column.valueOf} />
            ),
    };
}

function labSettingsText(toolsText: ToolsText, scenario: LabScenario): string {
    const { format, t } = toolsText;
    return [
        t('lab.settings.risk', {
            amount: format.currency(scenario.riskPerTrade),
        }),
        format.exactPercent(scenario.winrate),
        format.ratio(scenario.rrRatio),
        t('lab.settings.trades', { count: scenario.tradesPerDay }),
        t('lab.settings.accounts', { count: scenario.accounts }),
        ...(scenario.accounts === 1
            ? []
            : [t(`lab.correlation.${scenario.correlation}`)]),
        describeDayStopRule(
            toolsText,
            scenario.dayStop,
            DayStopRuleStyle.Compact,
        ),
    ]
        .map((part) => part.split(' ').join(NO_BREAK_SPACE))
        .join(' · ');
}

function ResultCell({
    children,
    isComputing,
    value,
}: {
    children: (v: number) => React.ReactNode;
    isComputing: boolean;
    value: number | undefined;
}) {
    const t = useTranslations('propTools.lab');
    if (value !== undefined) return children(value);
    return isComputing ? (
        <SkeletonText className="w-12" />
    ) : (
        <MissingValue reason={t('notSimulated')} />
    );
}

function resultColumn({
    header,
    id,
    meta = NUMBER_META,
    text,
    valueOf,
}: ResultColumn): DataTableColumn<StrategyLabRow> {
    return {
        accessorFn: ({ result }) =>
            result === undefined ? undefined : valueOf(result),
        cell: ({ row: { original } }) => (
            <ResultCell
                isComputing={original.isComputing}
                value={
                    original.result === undefined
                        ? undefined
                        : valueOf(original.result)
                }
            >
                {text}
            </ResultCell>
        ),
        header,
        id,
        meta,
    };
}

function ShareCell({
    row: { isComputing, result },
    valueOf,
}: {
    readonly row: StrategyLabRow;
    readonly valueOf: ResultColumn['valueOf'];
}) {
    const format = useLocaleFormat();
    return (
        <ResultCell
            isComputing={isComputing}
            value={result === undefined ? undefined : valueOf(result)}
        >
            {(value) => format.simulatedShare(value, result?.trials ?? null)}
        </ResultCell>
    );
}

function shareColumn(
    { format }: ToolsText,
    column: Omit<ResultColumn, 'text'>,
): DataTableColumn<StrategyLabRow> {
    return {
        ...resultColumn({ ...column, text: (value) => format.percent(value) }),
        cell: ({ row }) => (
            <ShareCell row={row.original} valueOf={column.valueOf} />
        ),
    };
}

function StrategyLabTable({
    columnsPlace,
    isHazardPriced,
    onEdit,
    onRemove,
    rows,
}: {
    columnsPlace: HTMLElement | null;
    isHazardPriced: boolean;
    onEdit: (scenario: LabScenario) => void;
    onRemove: (id: string) => void;
    rows: StrategyLabRow[];
}) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const hasStopPoints = rows.some((row) => row.scenario.stopPoints !== null);
    const hasGroups = rows.some(
        (row) => row.scenario.correlation === CorrelationMode.Grouped,
    );
    const hasSeparateOutcomes = rows.some((row) => !isOneOutcome(row.scenario));
    const columns = useMemo<DataTableColumn<StrategyLabRow>[]>(
        () => [
            {
                accessorFn: (r) =>
                    labScenarioLabel(toolsText, r.scenario.label),
                cell: ({ row: { original } }) => (
                    <span className="flex flex-col gap-1 lg:min-w-56">
                        <span data-slot="scenario-name">
                            {labScenarioLabel(
                                toolsText,
                                original.scenario.label,
                            )}
                        </span>
                        <span className="text-xs font-normal text-pretty whitespace-normal text-ink-muted">
                            {labSettingsText(toolsText, original.scenario)}
                        </span>
                    </span>
                ),
                header: t('column.scenario'),
                id: 'label',
                meta: { isRowHeader: true },
            },
            resultColumn({
                header: t('lab.column.expectedMonthly'),
                id: 'monthly',
                meta: MAIN_META,
                text: (value) => format.currency(value),
                valueOf: (result) => result.expectedMonthlyNet,
            }),
            ...(isHazardPriced ? hazardColumns(toolsText) : []),
            shareColumn(toolsText, {
                header: t('lab.column.mcEvalPass'),
                id: 'mc-pass',
                meta: MAIN_META,
                valueOf: (result) => result.perAccountPass,
            }),
            shareColumn(toolsText, {
                header: t('lab.column.mcSurvive'),
                id: 'mc-survive',
                meta: MAIN_META,
                valueOf: (result) => result.perAccountFundedSurvival,
            }),
            ...(hasSeparateOutcomes
                ? [
                      jointShareColumn(toolsText, {
                          header: t('lab.column.atLeastHalfSurvive'),
                          id: 'phalf-survive',
                          meta: MAIN_META,
                          valueOf: (result) =>
                              result.pAtLeastFundedSurvival.kHalf,
                      }),
                  ]
                : []),
            resultColumn({
                header: t('lab.column.expectedPass'),
                id: 'expected-pass',
                text: (value) => format.number(value, 1),
                valueOf: (result) => result.expectedAccountsPass,
            }),
            shareColumn(toolsText, {
                header: t('lab.column.anyLost'),
                id: 'bust',
                valueOf: (result) => result.pHitDDLimit,
            }),
            resultColumn({
                header: t('lab.column.maxLossStreak'),
                id: 'streak',
                text: (value) => format.number(value, 1),
                valueOf: (result) => result.expectedMaxLossStreak,
            }),
            resultColumn({
                header: t('lab.column.simulatedTrades'),
                id: 'trades',
                text: (value) => format.number(value, 2),
                valueOf: (result) => result.meanTradesPerDay,
            }),
            ...(hasSeparateOutcomes
                ? [
                      jointShareColumn(toolsText, {
                          header: t('lab.column.atLeastOnePass'),
                          id: 'p1',
                          valueOf: (result) => result.pAtLeast.k1,
                      }),
                      jointShareColumn(toolsText, {
                          header: t('lab.column.atLeastHalfPass'),
                          id: 'phalf',
                          valueOf: (result) => result.pAtLeast.kHalf,
                      }),
                      jointShareColumn(toolsText, {
                          header: t('lab.column.allPass'),
                          id: 'pall',
                          valueOf: (result) => result.pAtLeast.kAll,
                      }),
                      jointShareColumn(toolsText, {
                          header: t('lab.column.atLeastOneSurvive'),
                          id: 'p1-survive',
                          valueOf: (result) => result.pAtLeastFundedSurvival.k1,
                      }),
                      jointShareColumn(toolsText, {
                          header: t('lab.column.allSurvive'),
                          id: 'pall-survive',
                          valueOf: (result) =>
                              result.pAtLeastFundedSurvival.kAll,
                      }),
                  ]
                : []),
            {
                accessorFn: (r) => r.result?.theoreticalPassProb,
                cell: ({ row }) => <TheoCell row={row.original} />,
                header: t('lab.column.theo'),
                id: 'theo',
                meta: NUMBER_META,
            },
            {
                accessorFn: (r) => r.scenario.riskPerTrade,
                cell: ({ row }) =>
                    format.currency(row.original.scenario.riskPerTrade),
                header: t('lab.column.risk'),
                id: 'risk',
                meta: NUMBER_META,
            },
            {
                accessorFn: (r) => r.scenario.winrate,
                cell: ({ row }) =>
                    format.exactPercent(row.original.scenario.winrate),
                header: t('lab.column.winRate'),
                id: 'wr',
                meta: NUMBER_META,
            },
            {
                accessorFn: (r) => r.scenario.rrRatio,
                cell: ({ row }) => format.ratio(row.original.scenario.rrRatio),
                header: t('lab.column.rr'),
                id: 'rr',
                meta: NUMBER_META,
            },
            {
                accessorFn: (r) => r.scenario.tradesPerDay,
                header: t('lab.column.tradesPerDay'),
                id: 'tpd',
                meta: NUMBER_META,
            },
            {
                accessorFn: (r) => r.scenario.instrument ?? t('notEnforced'),
                header: t('column.instrument'),
                id: 'instrument',
                meta: DETAIL_META,
            },
            ...(hasStopPoints
                ? [
                      {
                          accessorFn: (r) => r.scenario.stopPoints ?? undefined,
                          cell: ({ row }) => {
                              const { stopPoints } = row.original.scenario;
                              return stopPoints === null ? (
                                  <MissingValue reason={t('lab.noStop')} />
                              ) : (
                                  format.exact(stopPoints)
                              );
                          },
                          header: t('lab.column.stopPoints'),
                          id: 'stop-points',
                          meta: NUMBER_META,
                      } satisfies DataTableColumn<StrategyLabRow>,
                  ]
                : []),
            {
                accessorFn: (r) => r.scenario.accounts,
                header: t('lab.column.accounts'),
                id: 'accts',
                meta: NUMBER_META,
            },
            {
                accessorFn: (r) =>
                    t(`lab.correlation.${r.scenario.correlation}`),
                header: t('lab.column.mode'),
                id: 'mode',
                meta: DETAIL_META,
            },
            ...(hasGroups
                ? [
                      {
                          accessorFn: (r) =>
                              r.scenario.correlation === CorrelationMode.Grouped
                                  ? r.scenario.groups
                                  : undefined,
                          cell: ({ row }) =>
                              row.original.scenario.correlation ===
                              CorrelationMode.Grouped ? (
                                  row.original.scenario.groups
                              ) : (
                                  <MissingValue reason={t('lab.noGroups')} />
                              ),
                          header: t('lab.column.groups'),
                          id: 'groups',
                          meta: NUMBER_META,
                      } satisfies DataTableColumn<StrategyLabRow>,
                  ]
                : []),
            {
                accessorFn: (r) =>
                    describeDayStopRule(
                        toolsText,
                        r.scenario.dayStop,
                        DayStopRuleStyle.Compact,
                    ),
                header: t('lab.column.dayStop'),
                id: 'day-stop',
                meta: DETAIL_META,
            },
            rowActionsColumn<StrategyLabRow>({
                actionsOf: ({ onlyOne, scenario }) => [
                    editRowAction(() => onEdit(scenario)),
                    {
                        confirm: {
                            confirmLabel: t('lab.remove'),
                            description: t('lab.removeDescription'),
                            title: t('lab.removeTitle', {
                                label: labScenarioLabel(
                                    toolsText,
                                    scenario.label,
                                ),
                            }),
                        },
                        icon: Trash2,
                        isDestructive: true,
                        isDisabled: onlyOne,
                        kind: RowActionKind.Select,
                        label: t('lab.remove'),
                        onSelect: () => onRemove(scenario.id),
                    },
                ],
                labelOf: ({ scenario }) =>
                    labScenarioLabel(toolsText, scenario.label),
            }),
        ],
        [
            format,
            hasGroups,
            hasSeparateOutcomes,
            hasStopPoints,
            isHazardPriced,
            onEdit,
            onRemove,
            t,
            toolsText,
        ],
    );

    return (
        <DataTable<StrategyLabRow>
            columns={columns}
            columnsMenuPlace={columnsPlace}
            data={rows}
            hasColumnsMenu
            initialColumnVisibility={HIDDEN_AT_FIRST}
            kind={DataTableKind.Comparison}
            rowId={(r) => r.scenario.id}
            skeletonRows={rows.length}
            tableClassName="app-prop-calculator__strategy-lab-table"
        />
    );
}

function TheoCell({ row }: { row: StrategyLabRow }) {
    const format = useLocaleFormat();
    const engineText = useText('propEngine');
    const { result } = row;
    if (result?.theoreticalPassReason !== undefined) {
        return (
            <MissingValue
                reason={
                    <p>
                        {economicsReasonText(
                            engineText,
                            result.theoreticalPassReason,
                        )}
                    </p>
                }
            />
        );
    }
    return (
        <ResultCell
            isComputing={row.isComputing}
            value={result?.theoreticalPassProb}
        >
            {(v) => format.percent(v)}
        </ResultCell>
    );
}
