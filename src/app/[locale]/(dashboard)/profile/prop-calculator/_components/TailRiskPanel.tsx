'use client';

import { ChartNoAxesColumn } from 'lucide-react';
import { type ReactNode, useMemo } from 'react';

import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { SampledSentence } from '~/components/SampledText';
import { knownCaption, StatStrip } from '~/components/StatStrip';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';
import { percentile } from '~/lib/prop-calculator/stats';

import { readyValue } from './bankroll/bankrollStatItems';
import { benchCaption } from './benchCaption';
import { CaptionedFigure, PendingCaptionedFigure } from './CaptionedFigure';
import {
    gainChanceBench,
    lossChanceBench,
    tailRatioBench,
} from './tailRiskBench';

export interface LossLimits {
    readonly accountSize: number;
    readonly drawdown: { readonly amount: number };
    readonly fundedDrawdown: { readonly amount: number };
}

interface TailRiskPanelProperties {
    plan: LossLimits;
    result: null | SimOutputs;
}

interface TailRiskRow {
    fractionOfCapital: number;
    gainP: null | number;
    lossP: number;
    threshold: number;
}

const NO_ROWS: TailRiskRow[] = [];
const SCENARIO_COUNT = 3;
const SMALLEST_SHARE = 0.1;

export function tailRiskFigures({
    accountSize,
    finalBalances,
}: Pick<SimOutputs, 'accountSize' | 'finalBalances'>) {
    if (finalBalances.length === 0) return null;

    const pnls = finalBalances.map((b) => b - accountSize);
    const n = pnls.length;

    const variable95 = -percentile(pnls, 5);
    const variable99 = -percentile(pnls, 1);

    const tail95 = pnls.filter((p) => p < -variable95);
    const cvar95 =
        tail95.length > 0
            ? -(tail95.reduce((s, v) => s + v, 0) / tail95.length)
            : variable95;

    const tail99 = pnls.filter((p) => p < -variable99);
    const cvar99 =
        tail99.length > 0
            ? -(tail99.reduce((s, v) => s + v, 0) / tail99.length)
            : variable99;

    const p95gain = percentile(pnls, 95);
    const p05loss = Math.abs(percentile(pnls, 5));
    const tailRatio = p05loss > 0 ? p95gain / p05loss : Infinity;

    const lossProb = (threshold: number) =>
        pnls.filter((p) => p < -threshold).length / n;

    const lossProb10 = lossProb(accountSize * 0.1);
    const lossProb25 = lossProb(accountSize * 0.25);
    const lossProb50 = lossProb(accountSize * 0.5);

    const gainProb = (threshold: number) =>
        pnls.filter((p) => p > threshold).length / n;

    return {
        accountSize,
        cvar95,
        cvar99,
        gainProb10: gainProb(accountSize * 0.1),
        gainProb25: gainProb(accountSize * 0.25),
        lossProb10,
        lossProb25,
        lossProb50,
        tailRatio,
        var95: variable95,
        var99: variable99,
    };
}

export default function TailRiskPanel({
    plan,
    result,
}: TailRiskPanelProperties) {
    const { format, t } = useText('propTools');
    const figures = useMemo(
        () => (result === null ? null : tailRiskFigures(result)),
        [result],
    );

    if (result !== null && figures === null) {
        return (
            <EmptyState
                description={t('tailRisk.emptyDescription')}
                icon={ChartNoAxesColumn}
                size={EmptyStateSize.Compact}
                title={t('tailRisk.emptyTitle')}
            />
        );
    }

    const largestLoss = Math.max(
        plan.drawdown.amount,
        plan.fundedDrawdown.amount,
    );
    const canLoseSmallest = largestLoss >= plan.accountSize * SMALLEST_SHARE;
    const scenarios = readyValue(figures, (m) =>
        tailScenarios(m, canLoseSmallest),
    );
    const reached = readyValue(scenarios, (rows) =>
        rows.filter(({ gainP, lossP }) => lossP > 0 || (gainP ?? 0) > 0),
    );
    const neverReached = (scenarios ?? []).filter(
        (row) => reached?.includes(row) === false,
    );
    const notes = [
        ...(canLoseSmallest
            ? []
            : [
                  t('tailRisk.cannotLose', {
                      amount: format.currency(largestLoss),
                      percent: format.percent(SMALLEST_SHARE, 0),
                  }),
              ]),
        ...(neverReached.length === 0
            ? []
            : [
                  t('tailRisk.neverReached', {
                      hasLoss: canLoseSmallest ? 'yes' : 'no',
                      percents: format.disjunctionList(
                          neverReached.map(({ fractionOfCapital }) =>
                              format.percent(fractionOfCapital, 0),
                          ),
                      ),
                  }),
              ]),
    ];
    const sharedLoss = figures === null ? null : sharedLossOf(figures);
    const show = (write: (m: NonNullable<typeof figures>) => ReactNode) =>
        readyValue(figures, write);

    return (
        <div className="app-prop-calculator__tail-risk flex flex-col gap-5">
            <StatStrip
                isLoading={figures === null}
                items={[
                    ...(sharedLoss === null
                        ? (['var95', 'cvar95', 'var99', 'cvar99'] as const).map(
                              (id) => ({
                                  ...knownCaption(t(`tailRisk.${id}Caption`)),
                                  id,
                                  label: t(`tailRisk.${id}`),
                                  value: show((m) => format.currency(m[id])),
                              }),
                          )
                        : [
                              {
                                  caption: t('tailRisk.sharedLossCaption'),
                                  id: 'shared-loss',
                                  label: t('tailRisk.sharedLoss'),
                                  value: format.currency(sharedLoss),
                              },
                          ]),
                    {
                        caption: show((m) =>
                            benchCaption(
                                t('tailRisk.tailRatioCaption'),
                                t(
                                    `tailRisk.ratioBench.${tailRatioBench(m.tailRatio)}`,
                                ),
                            ),
                        ),
                        id: 'tail-ratio',
                        label: t('tailRisk.tailRatio'),
                        pendingCaption: (
                            <SampledSentence
                                write={(sampled) =>
                                    benchCaption(
                                        t('tailRisk.tailRatioCaption'),
                                        sampled(
                                            t('tailRisk.ratioBench.marginal'),
                                        ),
                                    )
                                }
                            />
                        ),
                        value: show((m) =>
                            Number.isFinite(m.tailRatio)
                                ? format.number(m.tailRatio, 2)
                                : '∞',
                        ),
                    },
                ]}
            />

            <div className="flex flex-col gap-3">
                <PanelSubheading>
                    {t('tailRisk.lossProbability')}
                </PanelSubheading>
                {notes.length > 0 && (
                    <p className="m-0 text-sm text-pretty text-ink-muted">
                        {notes.join(' ')}
                    </p>
                )}
                {reached?.length !== 0 && (
                    <TailRiskTable hasLoss={canLoseSmallest} rows={reached} />
                )}
            </div>
        </div>
    );
}

function sharedLossOf({
    cvar95,
    cvar99,
    var95,
    var99,
}: NonNullable<ReturnType<typeof tailRiskFigures>>): null | number {
    const rounded = new Set(
        [cvar95, cvar99, var95, var99].map((loss) => Math.round(loss)),
    );
    return rounded.size === 1 ? var95 : null;
}

function TailRiskTable({
    hasLoss,
    rows,
}: {
    readonly hasLoss: boolean;
    readonly rows: null | TailRiskRow[];
}) {
    const { format, t } = useText('propTools');
    const columns = useMemo<DataTableColumn<TailRiskRow>[]>(
        () => [
            {
                accessorFn: (r) => r.fractionOfCapital,
                cell: ({ row }) => (
                    <span className="text-foreground">
                        {t('tailRisk.lose', {
                            percent: format.percent(
                                row.original.fractionOfCapital,
                                0,
                            ),
                        })}
                    </span>
                ),
                header: t('column.scenario'),
                id: 'scenario',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => r.threshold,
                cell: ({ row }) => (
                    <span className="text-muted-foreground">
                        {format.currency(row.original.threshold)}
                    </span>
                ),
                header: t('tailRisk.threshold'),
                id: 'threshold',
                meta: { kind: DataTableColumnKind.Number },
            },
            ...(hasLoss
                ? [
                      {
                          accessorFn: (r) => r.lossP,
                          cell: ({ row }) => (
                              <CaptionedFigure
                                  caption={t(
                                      `tailRisk.lossBench.${lossChanceBench(row.original.lossP)}`,
                                  )}
                                  figure={format.percent(row.original.lossP)}
                              />
                          ),
                          header: t('tailRisk.loss'),
                          id: 'lossP',
                          meta: {
                              kind: DataTableColumnKind.Number,
                              pending: PendingCaptionedFigure,
                          },
                      } satisfies DataTableColumn<TailRiskRow>,
                  ]
                : []),
            {
                accessorFn: (r) => r.gainP ?? undefined,
                cell: ({ row }) => {
                    const g = row.original.gainP;
                    return g === null ? (
                        <MissingValue reason={t('tailRisk.noGainReason')} />
                    ) : (
                        <CaptionedFigure
                            caption={t(
                                `tailRisk.gainBench.${gainChanceBench(g)}`,
                            )}
                            figure={format.percent(g)}
                        />
                    );
                },
                header: t('tailRisk.gain'),
                id: 'gainP',
                meta: {
                    kind: DataTableColumnKind.Number,
                    pending: (index) =>
                        index === SCENARIO_COUNT - 1 ? (
                            <SkeletonText className="w-20" />
                        ) : (
                            <PendingCaptionedFigure />
                        ),
                },
            },
        ],
        [format, hasLoss, t],
    );
    return (
        <DataTable<TailRiskRow>
            columns={columns}
            data={rows ?? NO_ROWS}
            initialSorting={[{ desc: false, id: 'scenario' }]}
            isLoading={rows === null}
            kind={DataTableKind.Comparison}
            rowId={(r) => String(r.fractionOfCapital)}
            skeletonRows={hasLoss ? SCENARIO_COUNT : SCENARIO_COUNT - 1}
            tableClassName="app-prop-calculator__tail-risk-table tabular-nums"
        />
    );
}

function tailScenarios(
    {
        accountSize,
        gainProb10,
        gainProb25,
        lossProb10,
        lossProb25,
        lossProb50,
    }: NonNullable<ReturnType<typeof tailRiskFigures>>,
    hasLoss: boolean,
): TailRiskRow[] {
    const scenarios = [
        {
            fractionOfCapital: SMALLEST_SHARE,
            gainP: gainProb10,
            lossP: lossProb10,
        },
        { fractionOfCapital: 0.25, gainP: gainProb25, lossP: lossProb25 },
        ...(hasLoss
            ? [{ fractionOfCapital: 0.5, gainP: null, lossP: lossProb50 }]
            : []),
    ];
    return scenarios.map((scenario) => ({
        ...scenario,
        threshold: accountSize * scenario.fractionOfCapital,
    }));
}
