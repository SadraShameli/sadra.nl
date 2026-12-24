'use client';

import { ChartNoAxesColumn } from 'lucide-react';
import { useMemo } from 'react';

import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip } from '~/components/StatStrip';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';
import { percentile } from '~/lib/prop-calculator/stats';
import { cn } from '~/lib/utilities';

import { benchCaption } from './benchCaption';
import { CaptionedFigure } from './CaptionedFigure';
import {
    gainChanceBench,
    lossChanceBench,
    tailRatioBench,
} from './tailRiskBench';

interface TailRiskPanelProperties {
    result: SimOutputs;
}

interface TailRiskRow {
    fractionOfCapital: number;
    gainP: null | number;
    lossP: number;
    threshold: number;
}

export default function TailRiskPanel({ result }: TailRiskPanelProperties) {
    const { format, t } = useText('propTools');
    const m = useMemo(() => {
        const { accountSize, finalBalances } = result;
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
    }, [result]);

    if (!m) {
        return (
            <EmptyState
                description={t('tailRisk.emptyDescription')}
                icon={ChartNoAxesColumn}
                size={EmptyStateSize.Compact}
                title={t('tailRisk.emptyTitle')}
            />
        );
    }

    const tailRatioString = Number.isFinite(m.tailRatio)
        ? format.fixed(m.tailRatio, 2)
        : '∞';

    return (
        <div className="app-prop-calculator__tail-risk flex flex-col gap-5">
            <StatStrip
                items={[
                    {
                        caption: t('tailRisk.var95Caption'),
                        id: 'var-95',
                        label: t('tailRisk.var95'),
                        value: format.compactCurrency(m.var95),
                    },
                    {
                        caption: t('tailRisk.cvar95Caption'),
                        id: 'cvar-95',
                        label: t('tailRisk.cvar95'),
                        value: format.compactCurrency(m.cvar95),
                    },
                    {
                        caption: t('tailRisk.var99Caption'),
                        id: 'var-99',
                        label: t('tailRisk.var99'),
                        value: format.compactCurrency(m.var99),
                    },
                    {
                        caption: t('tailRisk.cvar99Caption'),
                        id: 'cvar-99',
                        label: t('tailRisk.cvar99'),
                        value: format.compactCurrency(m.cvar99),
                    },
                    {
                        caption: benchCaption(
                            t('tailRisk.tailRatioCaption'),
                            t(
                                `tailRisk.ratioBench.${tailRatioBench(m.tailRatio)}`,
                            ),
                        ),
                        id: 'tail-ratio',
                        label: t('tailRisk.tailRatio'),
                        value: tailRatioString,
                    },
                ]}
            />

            <div className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('tailRisk.lossProbability')}
                </PanelSubheading>
                <TailRiskTable
                    rows={[
                        {
                            fractionOfCapital: 0.1,
                            gainP: m.gainProb10,
                            lossP: m.lossProb10,
                            threshold: m.accountSize * 0.1,
                        },
                        {
                            fractionOfCapital: 0.25,
                            gainP: m.gainProb25,
                            lossP: m.lossProb25,
                            threshold: m.accountSize * 0.25,
                        },
                        {
                            fractionOfCapital: 0.5,
                            gainP: null,
                            lossP: m.lossProb50,
                            threshold: m.accountSize * 0.5,
                        },
                    ]}
                />
            </div>
        </div>
    );
}

function TailRiskTable({ rows }: { rows: TailRiskRow[] }) {
    const { format, t } = useText('propTools');
    const columns = useMemo<DataTableColumn<TailRiskRow>[]>(
        () => [
            {
                accessorFn: (r) =>
                    t('tailRisk.lose', {
                        percent: format.percent(r.fractionOfCapital, 0),
                    }),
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
                        {format.compactCurrency(row.original.threshold)}
                    </span>
                ),
                header: t('tailRisk.threshold'),
                id: 'threshold',
            },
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
            },
            {
                accessorFn: (r) => r.gainP ?? -1,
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
            },
        ],
        [format, t],
    );
    return (
        <DataTable<TailRiskRow>
            columns={columns}
            data={rows}
            kind={DataTableKind.Comparison}
            rowId={(r) => String(r.fractionOfCapital)}
            tableClassName={cn(
                'app-prop-calculator__tail-risk-table',
                'text-xs tabular-nums',
            )}
        />
    );
}
