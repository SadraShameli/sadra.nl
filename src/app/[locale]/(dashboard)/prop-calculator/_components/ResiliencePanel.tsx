'use client';

import { useMemo } from 'react';

import { StatStrip } from '~/components/StatStrip';
import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';
import { type SimInputs, type SimOutputs } from '~/lib/prop-calculator';
import { cn } from '~/lib/utilities';

import { resilienceFigures, type ResilienceRow } from './resilienceModel';
import { ValueOrMissing } from './ValueOrMissing';

interface ResiliencePanelProperties {
    baseInputs: SimInputs;
    result: SimOutputs;
}

export default function ResiliencePanel({
    baseInputs,
    result,
}: ResiliencePanelProperties) {
    const { format, t } = useText('propTools');
    const data = useMemo(
        () => resilienceFigures(baseInputs, result),
        [baseInputs, result],
    );

    const buffer = data.lossToler - data.p95;

    return (
        <div className="app-prop-calculator__resilience flex flex-col gap-4">
            <StatStrip
                items={[
                    {
                        caption: t('resilience.lossToleranceCaption'),
                        id: 'loss-tolerance',
                        label: t('resilience.lossTolerance'),
                        value: data.lossToler,
                    },
                    {
                        caption: t('resilience.worstStreakCaption'),
                        id: 'p95-worst-streak',
                        label: t('resilience.worstStreak'),
                        value: data.p95,
                    },
                    {
                        caption: t(
                            buffer >= 0
                                ? 'resilience.safeMargin'
                                : 'resilience.atRisk',
                        ),
                        id: 'buffer',
                        label: t('resilience.buffer'),
                        value: buffer >= 0 ? `+${buffer}` : buffer,
                    },
                ]}
            />

            <ResilienceTable rows={data.rows} />

            {data.p95 > 0 && (
                <p className="m-0 text-xs text-muted-foreground">
                    {t.rich('resilience.safeRisk', {
                        losses: String(data.p95),
                        percent: format.percent(data.safeRiskPct / 100, 2),
                        risk: format.wholeOrCentsCurrency(data.safeRisk),
                        strong: (chunks) => (
                            <span className="font-mono font-semibold text-foreground">
                                {chunks}
                            </span>
                        ),
                    })}
                </p>
            )}
        </div>
    );
}

function ResilienceTable({ rows }: { rows: readonly ResilienceRow[] }) {
    const { format, t } = useText('propTools');
    const hasProbability = rows.some((row) => row.prob !== null);
    const columns = useMemo<DataTableColumn<ResilienceRow>[]>(
        () => [
            {
                accessorFn: (r) => r.n,
                cell: ({ row }) => (
                    <span>
                        {t('resilience.inARow', {
                            count: String(row.original.n),
                        })}
                        {row.original.isTolerance && (
                            <span className="ml-1 text-xs text-muted-foreground">
                                {t('resilience.bustLimit')}
                            </span>
                        )}
                    </span>
                ),
                header: t('resilience.streak'),
                id: 'streak',
                meta: { isRowHeader: true },
            },
            ...(hasProbability
                ? [
                      {
                          accessorFn: (r) => r.prob ?? undefined,
                          cell: ({ row }) => (
                              <ValueOrMissing
                                  reason={t('missingReason.noPass')}
                                  value={
                                      row.original.prob === null
                                          ? null
                                          : format.percent(row.original.prob)
                                  }
                              />
                          ),
                          header: t('resilience.occurs'),
                          id: 'prob',
                          sortUndefined: 'last',
                      } satisfies DataTableColumn<ResilienceRow>,
                  ]
                : []),
            {
                accessorFn: (r) => r.damage,
                cell: ({ row }) => format.currency(row.original.damage),
                header: t('resilience.damage'),
                id: 'damage',
            },
            {
                accessorFn: (r) => (r.survives ? 1 : 0),
                cell: ({ row }) =>
                    t(
                        row.original.survives
                            ? 'resilience.yes'
                            : 'resilience.bust',
                    ),
                header: t('resilience.survives'),
                id: 'survives',
            },
        ],
        [format, hasProbability, t],
    );
    return (
        <DataTable<ResilienceRow>
            columns={columns}
            data={[...rows]}
            kind={DataTableKind.Comparison}
            rowId={(r) => String(r.n)}
            tableClassName={cn(
                'app-prop-calculator__resilience-table',
                'text-xs tabular-nums',
            )}
        />
    );
}
