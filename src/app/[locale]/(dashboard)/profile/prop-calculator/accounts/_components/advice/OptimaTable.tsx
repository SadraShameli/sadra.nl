import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { StaleDataNotice } from '~/components/StaleDataNotice';
import { Badge } from '~/components/ui/badge';
import { Card } from '~/components/ui/card';
import { DataTable, DataTableKind } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import {
    type DpAdviceRecordInput,
    type DpAdviceRowsView,
    type DpAdviceRowView,
    dpAdviceRowViewsOf,
    DpSamplesViewKind,
    figureTextOf,
    type OptimumRowView,
} from './adviceViewModel';

enum OptimaTableColumn {
    Result = 'result',
    Source = 'source',
}

export interface DpAdviceQuery {
    readonly data: readonly DpAdviceRecordInput[] | undefined;
    readonly error: null | { readonly message: string };
    readonly isError: boolean;
}

export function DpAdviceSection({ query }: { readonly query: DpAdviceQuery }) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const engineText = useText('propEngine');
    if (query.isError && query.data === undefined) {
        return (
            <QueryErrorNotice
                query={query}
                title={t('advicePanel.dp.loadFailed')}
            />
        );
    }
    if (query.data === undefined) {
        return (
            <p aria-busy="true" className="text-sm">
                <SkeletonText className="w-80" />
            </p>
        );
    }
    const view = dpAdviceRowViewsOf(text, engineText, query.data);
    return (
        <>
            <StaleDataNotice queries={[query]} subject="stored DP solves" />
            {view.rows.length === 0 ? (
                <EmptyState
                    className="border border-dashed py-6"
                    description={t('advicePanel.dp.emptyHint')}
                    title={t('advicePanel.dp.empty')}
                />
            ) : (
                <DpAdviceRows view={view} />
            )}
        </>
    );
}

export function OptimaTable({
    isLoading = false,
    rows,
}: {
    readonly isLoading?: boolean;
    readonly rows: readonly OptimumRowView[];
}) {
    const text = useText('propAccountDetail');
    const { t } = text;
    if (!isLoading && rows.length === 0) {
        return (
            <EmptyState
                size={EmptyStateSize.Compact}
                title={t('advicePanel.optima.empty')}
            />
        );
    }
    return (
        <DataTable
            columns={[
                {
                    cell: ({ row: { original: row } }) => <>{row.label}</>,
                    header: t('advicePanel.optima.column.source'),
                    id: OptimaTableColumn.Source,
                    meta: { isRowHeader: true },
                },
                {
                    cell: ({ row: { original: row } }) => (
                        <>
                            <p>{row.text}</p>
                            {row.figures.length > 0 && (
                                <ul className="mt-1 flex flex-col gap-0.5 text-xs text-muted-foreground tabular-nums">
                                    {row.figures.map((figure) => (
                                        <li key={figure.kind}>
                                            {t('advicePanel.optima.figure', {
                                                label: figure.label,
                                                value: figureTextOf(
                                                    text,
                                                    figure,
                                                ),
                                            })}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </>
                    ),
                    header: t('advicePanel.optima.column.result'),
                    id: OptimaTableColumn.Result,
                    meta: { pending: () => <PendingOptimum /> },
                },
            ]}
            data={[...rows]}
            isLoading={isLoading}
            kind={DataTableKind.Sequence}
            skeletonRows={3}
        />
    );
}

function DpAdviceRowCard({ row }: { readonly row: DpAdviceRowView }) {
    const { t } = useText('propAccountDetail');
    return (
        <li>
            <Card className="gap-1 p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge>
                        {t(
                            row.isValidated
                                ? 'advicePanel.dp.validated'
                                : 'advicePanel.dp.notValidated',
                        )}
                    </Badge>
                    {row.isStale && <Badge>{t('advicePanel.dp.stale')}</Badge>}
                </div>
                <p>{row.validationText}</p>
                <p>{row.eligibilityText}</p>
                <TextList texts={row.staleTexts} />
                <DpSamples row={row} />
                <TextList
                    className="text-xs text-muted-foreground"
                    texts={row.assumptionTexts}
                />
                <TextList className="text-xs" texts={row.gapTexts} />
                <TextList className="tabular-nums" texts={row.valueTexts} />
                {row.valueNote !== null && (
                    <p className="text-xs text-muted-foreground">
                        {row.valueNote}
                    </p>
                )}
                <p className="text-xs text-muted-foreground">
                    {row.provenanceText}
                </p>
            </Card>
        </li>
    );
}

function DpAdviceRows({ view }: { readonly view: DpAdviceRowsView }) {
    return (
        <div className="flex flex-col gap-2">
            <ul className="flex list-none flex-col gap-3">
                {view.rows.map((row) => (
                    <DpAdviceRowCard key={row.id} row={row} />
                ))}
            </ul>
            {view.hiddenText !== null && (
                <p className="text-xs text-muted-foreground">
                    {view.hiddenText}
                </p>
            )}
        </div>
    );
}

function DpSamples({ row }: { readonly row: DpAdviceRowView }) {
    const { t } = useText('propAccountDetail');
    const { samples } = row;
    if (samples.kind === DpSamplesViewKind.Unavailable) {
        return <p>{samples.text}</p>;
    }
    return (
        <div className="flex flex-col gap-0.5">
            <p>{samples.stageText}</p>
            <ul className="flex list-none flex-col gap-0.5 text-xs tabular-nums">
                {samples.lines.map((line, index) => (
                    <li key={String(index)}>
                        {t('advicePanel.dp.sample', {
                            cushion: line.cushionText,
                            label: line.label,
                            risks: line.riskTexts.join('; '),
                        })}
                    </li>
                ))}
            </ul>
        </div>
    );
}

function TextList({
    className,
    texts,
}: {
    readonly className?: string;
    readonly texts: readonly string[];
}) {
    if (texts.length === 0) return null;
    return (
        <ul className={cn('flex list-none flex-col gap-0.5', className)}>
            {texts.map((text, index) => (
                <li key={String(index)}>{text}</li>
            ))}
        </ul>
    );
}

const PENDING_FIGURES = [0, 1, 2] as const;

function PendingOptimum() {
    return (
        <div>
            <p>
                <SkeletonText className="w-48" />
            </p>
            <ul className="mt-1 flex flex-col gap-0.5 text-xs">
                {PENDING_FIGURES.map((figure) => (
                    <li key={figure}>
                        <SkeletonText className="w-40" />
                    </li>
                ))}
            </ul>
        </div>
    );
}
