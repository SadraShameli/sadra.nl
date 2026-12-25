'use client';

import { useMemo } from 'react';

import { SampledText } from '~/components/SampledText';
import { knownCaption, StatStrip } from '~/components/StatStrip';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';
import { type SimInputs, type SimOutputs } from '~/lib/prop-calculator';

import { readyValue } from './bankroll/bankrollStatItems';
import { SAMPLE_AMOUNT, SAMPLE_SHARE } from './pendingSamples';
import {
    listedStreaks,
    resilienceFigures,
    type ResilienceRow,
} from './resilienceModel';
import { ValueOrMissing } from './ValueOrMissing';

interface ResiliencePanelProperties {
    baseInputs: SimInputs;
    result: null | SimOutputs;
}

export default function ResiliencePanel({
    baseInputs,
    result,
}: ResiliencePanelProperties) {
    const { format, t } = useText('propTools');
    const data = useMemo(
        () => (result === null ? null : resilienceFigures(baseInputs, result)),
        [baseInputs, result],
    );

    const buffer = readyValue(data, (ready) => ready.lossToler - ready.p95);

    return (
        <div className="app-prop-calculator__resilience flex flex-col gap-4">
            <StatStrip
                isLoading={data === null}
                items={[
                    {
                        ...knownCaption(t('resilience.lossToleranceCaption')),
                        id: 'loss-tolerance',
                        label: t('resilience.lossTolerance'),
                        value: readyValue(data, (ready) => ready.lossToler),
                    },
                    {
                        ...knownCaption(t('resilience.worstStreakCaption')),
                        id: 'p95-worst-streak',
                        label: t('resilience.worstStreak'),
                        value: readyValue(data, (ready) => ready.p95),
                    },
                    {
                        caption: readyValue(buffer, (ready) =>
                            t(
                                ready >= 0
                                    ? 'resilience.safeMargin'
                                    : 'resilience.atRisk',
                            ),
                        ),
                        id: 'buffer',
                        label: t('resilience.buffer'),
                        value: readyValue(buffer, (ready) =>
                            ready >= 0 ? `+${ready}` : ready,
                        ),
                    },
                ]}
            />

            <ResilienceTable
                rows={data?.rows ?? null}
                skeletonRows={listedStreaks(baseInputs).length}
            />
            <p className="m-0 text-sm text-pretty text-ink-muted">
                {t('resilience.damageLimit', {
                    amount: format.currency(baseInputs.plan.drawdown.amount),
                })}
            </p>

            {data === null ? (
                <p className="m-0 text-sm">
                    <SampledText>
                        {t.rich('resilience.safeRisk', {
                            losses: '10',
                            percent: format.percent(SAMPLE_SHARE / 10, 2),
                            risk: format.wholeOrCentsCurrency(SAMPLE_AMOUNT),
                            strong: (chunks) => (
                                <span className="font-semibold tabular-nums">
                                    {chunks}
                                </span>
                            ),
                        })}
                    </SampledText>
                </p>
            ) : (
                data.p95 > 0 && (
                    <p className="m-0 text-sm text-ink-muted">
                        {t.rich('resilience.safeRisk', {
                            losses: String(data.p95),
                            percent: format.exactPercent(
                                Math.round(data.safeRiskPct * 100) / 10_000,
                            ),
                            risk: data.isJustUnderSplit
                                ? t('resilience.justUnder', {
                                      amount: format.wholeOrCentsCurrency(
                                          data.evenSplit,
                                      ),
                                  })
                                : format.wholeOrCentsCurrency(data.safeRisk),
                            strong: (chunks) => (
                                <span className="font-semibold text-foreground tabular-nums">
                                    {chunks}
                                </span>
                            ),
                        })}
                    </p>
                )
            )}
        </div>
    );
}

function ResilienceTable({
    rows,
    skeletonRows,
}: {
    rows: null | readonly ResilienceRow[];
    skeletonRows: number;
}) {
    const { format, t } = useText('propTools');
    const hasProbability =
        rows === null || rows.some((row) => row.prob !== null);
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
                          meta: { kind: DataTableColumnKind.Number },
                          sortUndefined: 'last',
                      } satisfies DataTableColumn<ResilienceRow>,
                  ]
                : []),
            {
                accessorFn: (r) => r.damage,
                cell: ({ row }) => format.currency(row.original.damage),
                header: t('resilience.damage'),
                id: 'damage',
                meta: { kind: DataTableColumnKind.Number },
            },
            {
                accessorFn: (r) => (r.survives ? 1 : 0),
                cell: ({ row }) =>
                    t(
                        row.original.survives
                            ? 'resilience.yes'
                            : 'resilience.no',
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
            data={[...(rows ?? [])]}
            initialSorting={[{ desc: false, id: 'streak' }]}
            isLoading={rows === null}
            kind={DataTableKind.Comparison}
            rowId={(r) => String(r.n)}
            skeletonRows={skeletonRows}
            tableClassName="app-prop-calculator__resilience-table tabular-nums"
        />
    );
}
