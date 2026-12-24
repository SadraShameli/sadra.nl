'use client';

import { ChartColumn, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { InfoNote } from '~/components/InfoNote';
import { MissingValue } from '~/components/MissingValue';
import {
    editRowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { SampledText } from '~/components/SampledText';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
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
import { cn } from '~/lib/utilities';

import { nextLabScenario } from './calculatorReducer';
import { DeferredDistributionChart } from './DeferredDistributionChart';
import { DayStopRuleStyle, describeDayStopRule } from './describeDayStopRule';
import { LabScenarioDialog } from './LabScenarioDialog';
import { labScenarioLabel } from './labScenarioLabel';
import { SAMPLE_AMOUNT, SAMPLE_SHARE } from './pendingSamples';
import { SimulationFailureNotice } from './SimulationFailureNotice';
import { type ToolsText } from './ToolsText';
import { type LabLinkOutcome, LabLinkStatus, type LabScenario } from './types';
import { type LabResult, useLabSimulation } from './useLabSimulation';

interface LabScenarioEdit {
    isNew: boolean;
    scenario: LabScenario;
}

interface StrategyLabPanelProperties {
    activationDiscountPercent: number;
    commissionPerRoundTrip: number;
    evalDiscountPercent: number;
    fundedHorizonDays: number;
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
    const { format, t } = toolsText;
    const writeError = useErrorText();
    const engineText = useText('propEngine');
    const { error, pending, refused, results } = useLabSimulation({
        activationDiscountPercent,
        commissionPerRoundTrip,
        discountPercent: evalDiscountPercent,
        fundedHorizonDays,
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

    const verdict = useMemo(() => {
        if (results.size === 0) return null;
        let best: null | { id: string; monthly: number; score: number } = null;
        for (const sc of scenarios) {
            const r = results.get(sc.id);
            if (!r || r.pAtLeastFundedSurvival.kHalf < 0.5) continue;
            if (!best || r.expectedMonthlyNet > best.monthly) {
                best = {
                    id: sc.id,
                    monthly: r.expectedMonthlyNet,
                    score: r.expectedMonthlyNet,
                };
            }
        }
        if (best) return best;
        let fallback: null | { id: string; monthly: number; score: number } =
            null;
        for (const sc of scenarios) {
            const r = results.get(sc.id);
            if (!r) continue;
            if (!fallback || r.expectedMonthlyNet > fallback.monthly) {
                fallback = {
                    id: sc.id,
                    monthly: r.expectedMonthlyNet,
                    score: r.expectedMonthlyNet,
                };
            }
        }
        return fallback;
    }, [results, scenarios]);

    const verdictScenario = verdict
        ? scenarios.find((s) => s.id === verdict.id)
        : null;
    const verdictResult = verdict ? results.get(verdict.id) : null;
    const [editing, setEditing] = useState<LabScenarioEdit | null>(null);

    return (
        <>
            <ToolPanel
                actions={
                    <>
                        <Button onClick={onReset} size="sm" variant="ghost">
                            <RotateCcw className="size-3.5" />
                            <span className="ml-1 text-xs">
                                {t('lab.reset')}
                            </span>
                        </Button>
                        <Button
                            disabled={scenarios.length >= MAX_LAB_SCENARIOS}
                            onClick={() =>
                                setEditing({
                                    isNew: true,
                                    scenario: nextLabScenario(
                                        toolsText,
                                        scenarios,
                                    ),
                                })
                            }
                            size="sm"
                            variant="outline"
                        >
                            <Plus className="size-3.5" />
                            <span className="ml-1 text-xs">{t('lab.add')}</span>
                        </Button>
                    </>
                }
                className="app-prop-calculator__strategy-lab"
                info={
                    <>
                        <p>{t('lab.info.intro')}</p>
                        <ul className="mt-2 list-disc pl-4">
                            <li>
                                {t.rich('lab.info.copy', {
                                    strong: strongText,
                                })}
                            </li>
                            <li>
                                {t.rich('lab.info.grouped', {
                                    strong: strongText,
                                })}
                            </li>
                            <li>
                                {t.rich('lab.info.independent', {
                                    strong: strongText,
                                })}
                            </li>
                        </ul>
                        <p className="mt-2">
                            {t('lab.info.theory', {
                                approximation: engineText.t(
                                    `economics.disclosure.${EconomicsDisclosure.RandomWalkApproximation}`,
                                ),
                            })}
                        </p>
                    </>
                }
                isComputing={pending}
                title={t('lab.title')}
                titleAs="h3"
            >
                {labLink.status === LabLinkStatus.Rejected && (
                    <Alert variant="destructive">
                        <AlertDescription className="text-xs">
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
                            label: labScenarioLabel(
                                toolsText,
                                refusal.item.label,
                            ),
                        })}
                    />
                ))}
                <SimulationFailureNotice message={error} />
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
                <StrategyLabTable
                    isHazardPriced={isHazardPriced}
                    onEdit={(scenario) =>
                        setEditing({ isNew: false, scenario })
                    }
                    onRemove={onRemove}
                    rows={scenarios.map((sc) => ({
                        isComputing: isAwaitingResult(sc.id),
                        isVerdict: verdict?.id === sc.id,
                        onlyOne: scenarios.length <= 1,
                        result: results.get(sc.id),
                        scenario: sc,
                    }))}
                />

                {verdict === null && pending && (
                    <StatusRow
                        detail={
                            <SampledText>
                                {t('lab.verdictWarning', {
                                    percent: format.percent(SAMPLE_SHARE),
                                })}
                            </SampledText>
                        }
                        title={
                            <SampledText>
                                {t.rich('lab.verdict', {
                                    amount: format.currency(SAMPLE_AMOUNT),
                                    label: labScenarioLabel(
                                        toolsText,
                                        scenarios[0]?.label ?? '',
                                    ),
                                    strong: (chunks) => (
                                        <strong>{chunks}</strong>
                                    ),
                                })}
                            </SampledText>
                        }
                        tone={StatusTone.Neutral}
                    />
                )}
                {verdict && verdictScenario && verdictResult && (
                    <StatusRow
                        detail={
                            verdictResult.pAtLeastFundedSurvival.kHalf >= 0.5
                                ? t('lab.verdictPass', {
                                      accounts: String(
                                          verdictScenario.accounts,
                                      ),
                                      half: String(
                                          Math.ceil(
                                              verdictScenario.accounts / 2,
                                          ),
                                      ),
                                      percent: format.simulatedShare(
                                          verdictResult.pAtLeastFundedSurvival
                                              .kHalf,
                                          verdictResult.trials,
                                      ),
                                  })
                                : t('lab.verdictWarning', {
                                      percent: format.simulatedShare(
                                          verdictResult.pAtLeastFundedSurvival
                                              .kHalf,
                                          verdictResult.trials,
                                      ),
                                  })
                        }
                        title={t.rich('lab.verdict', {
                            amount: format.currency(
                                verdictResult.expectedMonthlyNet,
                            ),
                            label: labScenarioLabel(
                                toolsText,
                                verdictScenario.label,
                            ),
                            strong: strongText,
                        })}
                        tone={
                            verdictResult.pAtLeastFundedSurvival.kHalf >= 0.5
                                ? StatusTone.Pass
                                : StatusTone.Warn
                        }
                    />
                )}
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
            <div className="app-prop-calculator__strategy-lab-charts grid gap-4 lg:grid-cols-2">
                {scenarios.map((scenario) => (
                    <LabScenarioChartPanel
                        isComputing={isAwaitingResult(scenario.id)}
                        key={scenario.id}
                        plan={plan}
                        result={results.get(scenario.id)}
                        scenario={scenario}
                    />
                ))}
            </div>
        </>
    );
}

function hazardColumns({
    format,
    t,
}: ToolsText): DataTableColumn<StrategyLabRow>[] {
    return [
        {
            accessorFn: (r) => r.result?.noTransferMonthlyNet,
            cell: ({ row }) => (
                <ResultCell
                    className="text-muted-foreground"
                    isComputing={row.original.isComputing}
                    value={
                        row.original.result?.noTransferMonthlyNet ?? undefined
                    }
                >
                    {(v) => format.compactCurrency(v)}
                </ResultCell>
            ),
            header: t('lab.column.expectedMonthlyNoTransfer'),
            id: 'monthly-no-transfer',
        },
        {
            accessorFn: (r) => r.result?.liveTransferProbability,
            cell: ({ row }) => (
                <ResultCell
                    isComputing={row.original.isComputing}
                    value={row.original.result?.liveTransferProbability}
                >
                    {(v) =>
                        format.simulatedShare(
                            v,
                            row.original.result?.trials ?? null,
                        )
                    }
                </ResultCell>
            ),
            header: t('lab.column.sentLive'),
            id: 'sent-live',
        },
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

function LabScenarioChartPanel({
    isComputing,
    plan,
    result,
    scenario,
}: {
    readonly isComputing: boolean;
    readonly plan: Plan;
    readonly result: LabResult | undefined;
    readonly scenario: LabScenario;
}) {
    const toolsText = useText('propTools');
    const { format, t } = toolsText;
    const poolingGap = result?.lifetimeCapPoolingGap ?? null;
    return (
        <ToolPanel
            className="app-prop-calculator__lab-scenario-chart"
            description={t('lab.chartDescription', {
                accounts: String(scenario.accounts),
                dayStop: describeDayStopRule(
                    toolsText,
                    scenario.dayStop,
                    DayStopRuleStyle.Compact,
                ),
                mode: t(`lab.correlation.${scenario.correlation}`),
            })}
            isComputing={isComputing}
            title={labScenarioLabel(toolsText, scenario.label)}
            titleAs="h3"
        >
            {result === undefined && !isComputing ? (
                <EmptyState
                    description={t('lab.notSimulated')}
                    icon={ChartColumn}
                    size={EmptyStateSize.Compact}
                    title={t('lab.noChart')}
                />
            ) : (
                <>
                    {poolingGap !== null && (
                        <SimulationFailureNotice
                            message={t('lab.lifetimeCapPooled', {
                                cap: format.currency(poolingGap),
                                plan: plan.label,
                            })}
                        />
                    )}
                    <DeferredDistributionChart
                        distribution={result?.accountsPassDistribution ?? null}
                    />
                    <StatStrip
                        isLoading={result === undefined}
                        items={[
                            {
                                id: 'expected-max-loss-streak',
                                label: t('lab.expectedMaxLossStreak'),
                                value:
                                    result &&
                                    format.fixed(
                                        result.expectedMaxLossStreak,
                                        1,
                                    ),
                            },
                            {
                                id: 'actual-trades-per-day',
                                label: t('lab.actualTradesPerDay'),
                                value:
                                    result &&
                                    format.fixed(result.meanTradesPerDay, 2),
                            },
                        ]}
                        size={StatStripSize.Compact}
                    />
                </>
            )}
        </ToolPanel>
    );
}

function MonoCell({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return <span className={cn('font-mono', className)}>{children}</span>;
}

function ResultCell({
    children,
    className,
    isComputing,
    value,
}: {
    children: (v: number) => React.ReactNode;
    className?: string;
    isComputing: boolean;
    value: number | undefined;
}) {
    const t = useTranslations('propTools.lab');
    if (value !== undefined) {
        return <MonoCell className={className}>{children(value)}</MonoCell>;
    }
    return isComputing ? (
        <SkeletonText className="w-12" />
    ) : (
        <MissingValue reason={t('notSimulated')} />
    );
}

function StrategyLabTable({
    isHazardPriced,
    onEdit,
    onRemove,
    rows,
}: {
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
    const columns = useMemo<DataTableColumn<StrategyLabRow>[]>(
        () => [
            {
                accessorFn: (r) =>
                    labScenarioLabel(toolsText, r.scenario.label),
                cell: ({ row }) =>
                    labScenarioLabel(toolsText, row.original.scenario.label),
                header: t('column.scenario'),
                id: 'label',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => r.scenario.riskPerTrade,
                cell: ({ row }) => (
                    <MonoCell>
                        {format.currency(row.original.scenario.riskPerTrade)}
                    </MonoCell>
                ),
                header: t('lab.column.risk'),
                id: 'risk',
            },
            {
                accessorFn: (r) => r.scenario.winrate,
                cell: ({ row }) => (
                    <MonoCell>
                        {format.percent(row.original.scenario.winrate)}
                    </MonoCell>
                ),
                header: t('lab.column.winRate'),
                id: 'wr',
            },
            {
                accessorFn: (r) => r.scenario.rrRatio,
                cell: ({ row }) => (
                    <MonoCell>
                        {format.exact(row.original.scenario.rrRatio)}
                    </MonoCell>
                ),
                header: t('lab.column.rr'),
                id: 'rr',
            },
            {
                accessorFn: (r) => r.scenario.tradesPerDay,
                cell: ({ row }) => (
                    <MonoCell>{row.original.scenario.tradesPerDay}</MonoCell>
                ),
                header: t('lab.column.tradesPerDay'),
                id: 'tpd',
            },
            {
                accessorFn: (r) => r.scenario.instrument ?? undefined,
                cell: ({ row }) => (
                    <MonoCell>
                        {row.original.scenario.instrument ?? t('notEnforced')}
                    </MonoCell>
                ),
                header: t('column.instrument'),
                id: 'instrument',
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
                                  <MonoCell>
                                      {format.exact(stopPoints)}
                                  </MonoCell>
                              );
                          },
                          header: t('lab.column.stopPoints'),
                          id: 'stop-points',
                      } satisfies DataTableColumn<StrategyLabRow>,
                  ]
                : []),
            {
                accessorFn: (r) => r.scenario.accounts,
                cell: ({ row }) => (
                    <MonoCell>{row.original.scenario.accounts}</MonoCell>
                ),
                header: t('lab.column.accounts'),
                id: 'accts',
            },
            {
                accessorFn: (r) =>
                    t(`lab.correlation.${r.scenario.correlation}`),
                cell: ({ row }) =>
                    t(`lab.correlation.${row.original.scenario.correlation}`),
                header: t('lab.column.mode'),
                id: 'mode',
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
                                  <MonoCell>
                                      {row.original.scenario.groups}
                                  </MonoCell>
                              ) : (
                                  <MissingValue reason={t('lab.noGroups')} />
                              ),
                          header: t('lab.column.groups'),
                          id: 'groups',
                      } satisfies DataTableColumn<StrategyLabRow>,
                  ]
                : []),
            {
                cell: ({ row }) =>
                    describeDayStopRule(
                        toolsText,
                        row.original.scenario.dayStop,
                        DayStopRuleStyle.Compact,
                    ),
                header: t('lab.column.dayStop'),
                id: 'day-stop',
            },
            {
                accessorFn: (r) => r.result?.perAccountPass,
                cell: ({ row }) => (
                    <ResultCell
                        isComputing={row.original.isComputing}
                        value={row.original.result?.perAccountPass}
                    >
                        {(v) =>
                            format.simulatedShare(
                                v,
                                row.original.result?.trials ?? null,
                            )
                        }
                    </ResultCell>
                ),
                header: t('lab.column.mcEvalPass'),
                id: 'mc-pass',
            },
            {
                accessorFn: (r) => r.result?.perAccountFundedSurvival,
                cell: ({ row }) => (
                    <ResultCell
                        isComputing={row.original.isComputing}
                        value={row.original.result?.perAccountFundedSurvival}
                    >
                        {(v) =>
                            format.simulatedShare(
                                v,
                                row.original.result?.trials ?? null,
                            )
                        }
                    </ResultCell>
                ),
                header: t('lab.column.mcSurvive'),
                id: 'mc-survive',
            },
            {
                accessorFn: (r) => r.result?.theoreticalPassProb,
                cell: ({ row }) => <TheoCell row={row.original} />,
                header: t('lab.column.theo'),
                id: 'theo',
                sortUndefined: 'last',
            },
            {
                accessorFn: (r) => r.result?.pAtLeast.k1,
                cell: ({ row }) => (
                    <ResultCell
                        isComputing={row.original.isComputing}
                        value={row.original.result?.pAtLeast.k1}
                    >
                        {(v) =>
                            format.simulatedShare(
                                v,
                                row.original.result?.trials ?? null,
                            )
                        }
                    </ResultCell>
                ),
                header: t('lab.column.atLeastOnePass'),
                id: 'p1',
            },
            {
                accessorFn: (r) => r.result?.pAtLeast.kHalf,
                cell: ({ row }) => (
                    <ResultCell
                        isComputing={row.original.isComputing}
                        value={row.original.result?.pAtLeast.kHalf}
                    >
                        {(v) =>
                            format.simulatedShare(
                                v,
                                row.original.result?.trials ?? null,
                            )
                        }
                    </ResultCell>
                ),
                header: t('lab.column.atLeastHalfPass'),
                id: 'phalf',
            },
            {
                accessorFn: (r) => r.result?.pAtLeast.kAll,
                cell: ({ row }) => (
                    <ResultCell
                        isComputing={row.original.isComputing}
                        value={row.original.result?.pAtLeast.kAll}
                    >
                        {(v) =>
                            format.simulatedShare(
                                v,
                                row.original.result?.trials ?? null,
                            )
                        }
                    </ResultCell>
                ),
                header: t('lab.column.allPass'),
                id: 'pall',
            },
            {
                accessorFn: (r) => r.result?.pAtLeastFundedSurvival.k1,
                cell: ({ row }) => (
                    <ResultCell
                        isComputing={row.original.isComputing}
                        value={row.original.result?.pAtLeastFundedSurvival.k1}
                    >
                        {(v) =>
                            format.simulatedShare(
                                v,
                                row.original.result?.trials ?? null,
                            )
                        }
                    </ResultCell>
                ),
                header: t('lab.column.atLeastOneSurvive'),
                id: 'p1-survive',
            },
            {
                accessorFn: (r) => r.result?.pAtLeastFundedSurvival.kHalf,
                cell: ({ row }) => (
                    <ResultCell
                        isComputing={row.original.isComputing}
                        value={
                            row.original.result?.pAtLeastFundedSurvival.kHalf
                        }
                    >
                        {(v) =>
                            format.simulatedShare(
                                v,
                                row.original.result?.trials ?? null,
                            )
                        }
                    </ResultCell>
                ),
                header: t('lab.column.atLeastHalfSurvive'),
                id: 'phalf-survive',
            },
            {
                accessorFn: (r) => r.result?.pAtLeastFundedSurvival.kAll,
                cell: ({ row }) => (
                    <ResultCell
                        isComputing={row.original.isComputing}
                        value={row.original.result?.pAtLeastFundedSurvival.kAll}
                    >
                        {(v) =>
                            format.simulatedShare(
                                v,
                                row.original.result?.trials ?? null,
                            )
                        }
                    </ResultCell>
                ),
                header: t('lab.column.allSurvive'),
                id: 'pall-survive',
            },
            {
                accessorFn: (r) => r.result?.expectedAccountsPass,
                cell: ({ row }) => (
                    <ResultCell
                        isComputing={row.original.isComputing}
                        value={row.original.result?.expectedAccountsPass}
                    >
                        {(v) => format.fixed(v, 1)}
                    </ResultCell>
                ),
                header: t('lab.column.expectedPass'),
                id: 'expected-pass',
            },
            {
                accessorFn: (r) => r.result?.expectedMonthlyNet,
                cell: ({ row }) => (
                    <ResultCell
                        isComputing={row.original.isComputing}
                        value={row.original.result?.expectedMonthlyNet}
                    >
                        {(v) => format.compactCurrency(v)}
                    </ResultCell>
                ),
                header: t('lab.column.expectedMonthly'),
                id: 'monthly',
            },
            ...(isHazardPriced ? hazardColumns(toolsText) : []),
            {
                accessorFn: (r) => r.result?.pHitDDLimit,
                cell: ({ row }) => (
                    <ResultCell
                        isComputing={row.original.isComputing}
                        value={row.original.result?.pHitDDLimit}
                    >
                        {(v) =>
                            format.simulatedShare(
                                v,
                                row.original.result?.trials ?? null,
                            )
                        }
                    </ResultCell>
                ),
                header: t('column.bust'),
                id: 'bust',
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
            data={rows}
            kind={DataTableKind.Comparison}
            rowId={(r) => r.scenario.id}
            skeletonRows={rows.length}
            tableClassName="app-prop-calculator__strategy-lab-table tabular-nums"
        />
    );
}

function strongText(chunks: React.ReactNode) {
    return <strong>{chunks}</strong>;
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
            className="text-muted-foreground"
            isComputing={row.isComputing}
            value={result?.theoreticalPassProb}
        >
            {(v) => format.percent(v)}
        </ResultCell>
    );
}
