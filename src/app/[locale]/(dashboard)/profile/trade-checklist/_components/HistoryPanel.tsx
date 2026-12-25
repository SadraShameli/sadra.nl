'use client';

import { NotebookText, Trash2 } from 'lucide-react';

import type { StoredAssessment } from '~/lib/trading/storedAssessment';

import { BlockableLink } from '~/components/NavigationBlocker';
import { useIsPagePending } from '~/components/PendingPage';
import { RelativeTime } from '~/components/RelativeTime';
import {
    deleteRowAction,
    RowActionKind,
    RowActionsMenu,
} from '~/components/RowActionsMenu';
import { Thing, THING_ICON } from '~/components/thingIcons';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { EmptyState } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { planDateTime } from '~/lib/trading/planTime';

import { assessmentLabel, GradeTile, OutcomeBadge } from './AssessmentBadges';
import { RECENT_ASSESSMENT_LIMIT } from './recentAssessments';

const ROW_CLASS =
    'relative flex items-center gap-3 py-2.5 first:pt-0 last:pb-0';

export function HistoryPanel({
    history,
    isDeletePending,
    onDelete,
    onDeleteAll,
    onSelect,
    total,
}: {
    readonly history: readonly StoredAssessment[];
    readonly isDeletePending: boolean;
    readonly onDelete: (id: string) => void;
    readonly onDeleteAll: () => void;
    readonly onSelect: (row: StoredAssessment) => void;
    readonly total: number;
}) {
    const { t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const isEmpty = !isPending && history.length === 0;

    return (
        <ToolPanel
            actions={
                !isEmpty && (
                    <RowActionsMenu
                        actions={[
                            {
                                icon: NotebookText,
                                kind: RowActionKind.Link,
                                label: t('history.openJournal'),
                                link: (content) => (
                                    <BlockableLink
                                        href={routes.tradeChecklist.journal}
                                    >
                                        {content}
                                    </BlockableLink>
                                ),
                            },
                            {
                                confirm: {
                                    confirmLabel: t('history.deleteAll'),
                                    description: t(
                                        'history.deleteAllDescription',
                                    ),
                                    title: t('history.deleteAllTitle', {
                                        count: total,
                                    }),
                                },
                                icon: Trash2,
                                isDestructive: true,
                                kind: RowActionKind.Select,
                                label: t('history.deleteAll'),
                                onSelect: onDeleteAll,
                            },
                        ]}
                        isPending={isDeletePending}
                        label={t('history.manage')}
                    />
                )
            }
            className="app-trade-checklist__history"
            description={
                isPending ? (
                    <SkeletonText className="w-28" />
                ) : isEmpty ? undefined : total > history.length ? (
                    t('history.newest', { shown: history.length, total })
                ) : (
                    t('history.count', { count: total })
                )
            }
            title={t('history.recent')}
        >
            {isEmpty ? (
                <EmptyState
                    description={t('history.emptyDescription')}
                    icon={THING_ICON[Thing.Trade]}
                    title={t('shared.noAssessmentsYet')}
                />
            ) : (
                <>
                    <ul className="app-trade-checklist__history-list m-0 list-none divide-y divide-line p-0">
                        {isPending &&
                            Array.from(
                                { length: RECENT_ASSESSMENT_LIMIT },
                                (_, index) => <PendingHistoryRow key={index} />,
                            )}
                        {history.map((row) => (
                            <HistoryRow
                                key={row.id}
                                onDelete={onDelete}
                                onSelect={onSelect}
                                row={row}
                            />
                        ))}
                    </ul>
                    <p className="m-0 text-sm text-ink-muted">
                        {t.rich('history.allInJournal', {
                            link: (chunks) => (
                                <BlockableLink
                                    className="text-ink underline underline-offset-4"
                                    href={routes.tradeChecklist.journal}
                                >
                                    {chunks}
                                </BlockableLink>
                            ),
                        })}
                    </p>
                </>
            )}
        </ToolPanel>
    );
}

function HistoryRow({
    onDelete,
    onSelect,
    row,
}: {
    readonly onDelete: (id: string) => void;
    readonly onSelect: (row: StoredAssessment) => void;
    readonly row: StoredAssessment;
}) {
    const { format, t } = useText('tradeChecklist');
    const time = planDateTime(format, row.createdAt);
    return (
        <li className={ROW_CLASS}>
            <GradeTile grade={row.grade} />
            <div className="flex min-h-10.5 min-w-0 flex-1 flex-col items-start justify-center gap-1">
                <Button
                    className="app-trade-checklist__history-item min-w-0 flex-wrap justify-start text-left tabular-nums after:absolute after:inset-0"
                    onClick={() => onSelect(row)}
                    size={null}
                    type="button"
                    variant={null}
                >
                    {format.score(row.score)}
                    {row.outcome !== null && (
                        <OutcomeBadge
                            outcome={row.outcome}
                            outcomeR={row.outcomeR}
                        />
                    )}
                </Button>
                <span className="text-xs text-ink-muted tabular-nums">
                    <RelativeTime text={time} value={row.createdAt} />
                </span>
            </div>
            <div className="relative z-1 -mr-2">
                <RowActionsMenu
                    actions={[
                        deleteRowAction({
                            description: t('history.deleteDescription'),
                            onDelete: () => onDelete(row.id),
                            title: t('history.deleteTitle', { date: time }),
                        }),
                    ]}
                    label={assessmentLabel({ format, t }, row, () => time)}
                />
            </div>
        </li>
    );
}

function PendingHistoryRow() {
    return (
        <li className={ROW_CLASS}>
            <GradeTile grade="" />
            <div className="flex min-h-10.5 min-w-0 flex-1 flex-col justify-center gap-1">
                <span className="text-sm">
                    <SkeletonText className="w-24" />
                </span>
                <span className="text-xs">
                    <SkeletonText className="w-32" />
                </span>
            </div>
        </li>
    );
}
