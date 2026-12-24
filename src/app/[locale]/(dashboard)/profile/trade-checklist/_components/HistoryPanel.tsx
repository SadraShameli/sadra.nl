'use client';

import { ClipboardList, MoreHorizontal, Trash2 } from 'lucide-react';
import { useState } from 'react';

import type { StoredAssessment } from '~/lib/trading/storedAssessment';

import { ListLimitNote } from '~/components/ListLimitNote';
import { useIsPagePending } from '~/components/PendingPage';
import { RelativeTime } from '~/components/RelativeTime';
import { deleteRowAction, RowActionsMenu } from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { EmptyState } from '~/components/ui/empty-state';
import {
    Item,
    ItemContent,
    ItemDescription,
    ItemGroup,
    ItemMedia,
    ItemTitle,
} from '~/components/ui/item';
import { ScrollArea } from '~/components/ui/scroll-area';
import { SkeletonText } from '~/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { useText } from '~/lib/i18n/useText';
import { cn, parseEnum } from '~/lib/utilities';

import { assessmentLabel, GradeTile, OutcomeBadge } from './AssessmentBadges';
import { RECENT_ASSESSMENT_LIMIT } from './recentAssessments';

const GRADE_ORDER: Partial<Record<string, number>> = {
    A: 1,
    'A+': 0,
    'A-': 2,
    B: 4,
    'B+': 3,
    'B-': 5,
    C: 7,
    'C+': 6,
    'C-': 8,
    D: 9,
    F: 10,
};

enum SortMode {
    Grade = 'grade',
    Newest = 'newest',
    Oldest = 'oldest',
}

const SORT_MODES: readonly SortMode[] = [
    SortMode.Newest,
    SortMode.Oldest,
    SortMode.Grade,
];

const PENDING_ROWS = 8;

const HISTORY_ITEM_CLASS =
    'h-auto min-w-0 flex-1 justify-start rounded-lg border-line text-left font-normal whitespace-normal hover:bg-muted/40';

export function HistoryPanel({
    history,
    isDeletePending,
    onDelete,
    onDeleteAll,
    onSelect,
}: {
    history: StoredAssessment[];
    isDeletePending: boolean;
    onDelete: (id: string) => void;
    onDeleteAll: () => void;
    onSelect: (row: StoredAssessment) => void;
}) {
    const { t } = useText('tradeChecklist');
    const [sortMode, setSortMode] = useState(SortMode.Newest);
    const isPending = useIsPagePending();
    const count = history.length;
    const isEmpty = !isPending && count === 0;

    return (
        <ToolPanel
            actions={
                !isEmpty && (
                    <ConfirmDialog
                        confirmLabel={t('history.deleteAll')}
                        description={t('history.deleteAllDescription')}
                        isPending={isDeletePending}
                        onConfirm={onDeleteAll}
                        title={t('history.deleteAllTitle')}
                    >
                        <Button
                            disabled={isDeletePending}
                            size="sm"
                            type="button"
                            variant="outline"
                        >
                            <Trash2 data-icon="inline-start" />
                            {t('history.clearAll')}
                        </Button>
                    </ConfirmDialog>
                )
            }
            className="app-trade-checklist__history"
            description={
                isPending ? <SkeletonText /> : t('history.count', { count })
            }
            title={t('history.recent')}
        >
            {isEmpty ? (
                <EmptyState
                    description={t('history.emptyDescription')}
                    icon={ClipboardList}
                    title={t('shared.noAssessmentsYet')}
                />
            ) : (
                <>
                    <ToggleGroup
                        aria-label={t('history.sort')}
                        className="justify-start"
                        onValueChange={(selected) => {
                            const mode = parseEnum(SortMode, selected);
                            if (mode !== null) setSortMode(mode);
                        }}
                        size="sm"
                        type="single"
                        value={sortMode}
                        variant="outline"
                    >
                        {SORT_MODES.map((mode) => (
                            <ToggleGroupItem key={mode} value={mode}>
                                {t(`history.sorts.${mode}`)}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                    <ScrollArea className="-mx-1 *:data-radix-scroll-area-viewport:max-h-115">
                        <ItemGroup
                            className={cn(
                                'app-trade-checklist__history-list',
                                'gap-2 px-1',
                            )}
                        >
                            {isPending &&
                                Array.from(
                                    { length: PENDING_ROWS },
                                    (_, index) => (
                                        <PendingHistoryRow key={index} />
                                    ),
                                )}
                            {sortedRows(history, sortMode).map((row) => (
                                <HistoryRow
                                    key={row.id}
                                    onDelete={onDelete}
                                    onSelect={onSelect}
                                    row={row}
                                />
                            ))}
                        </ItemGroup>
                    </ScrollArea>
                    <ListLimitNote
                        className={isPending ? 'invisible' : undefined}
                        count={isPending ? RECENT_ASSESSMENT_LIMIT : count}
                        hint={t('history.journalHasAll')}
                        limit={RECENT_ASSESSMENT_LIMIT}
                        noun="assessments"
                    />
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
    onDelete: (id: string) => void;
    onSelect: (row: StoredAssessment) => void;
    row: StoredAssessment;
}) {
    const { format, t } = useText('tradeChecklist');
    const displayDateTime = useDisplayDateTime();
    return (
        <div className="flex items-center gap-1">
            <Item
                asChild
                className={HISTORY_ITEM_CLASS}
                size="sm"
                variant="outline"
            >
                <Button
                    className="app-trade-checklist__history-item"
                    onClick={() => onSelect(row)}
                    type="button"
                    variant="ghost"
                >
                    <ItemMedia>
                        <GradeTile grade={row.grade} />
                    </ItemMedia>
                    <ItemContent className="min-w-0">
                        <ItemTitle className="flex-wrap">
                            <span className="font-mono tabular-nums">
                                {format.decimal(row.score, 0)}
                                <span className="text-muted-foreground">
                                    /100
                                </span>
                            </span>
                            {row.outcome !== null && (
                                <OutcomeBadge
                                    outcome={row.outcome}
                                    outcomeR={row.outcomeR}
                                />
                            )}
                        </ItemTitle>
                        <ItemDescription>
                            <RelativeTime value={row.createdAt} />
                        </ItemDescription>
                    </ItemContent>
                </Button>
            </Item>
            <RowActionsMenu
                actions={[
                    deleteRowAction({
                        description: t('history.deleteDescription'),
                        onDelete: () => onDelete(row.id),
                        title: t('history.deleteTitle'),
                    }),
                ]}
                label={assessmentLabel({ format, t }, row, displayDateTime)}
            />
        </div>
    );
}

function PendingHistoryRow() {
    return (
        <div className="flex items-center gap-1">
            <Item className={HISTORY_ITEM_CLASS} size="sm" variant="outline">
                <ItemMedia>
                    <GradeTile grade="" />
                </ItemMedia>
                <ItemContent className="min-w-0">
                    <ItemTitle className="flex-wrap">
                        <span>
                            <SkeletonText />
                        </span>
                    </ItemTitle>
                    <ItemDescription>
                        <SkeletonText className="w-20" />
                    </ItemDescription>
                </ItemContent>
            </Item>
            <Button
                aria-hidden
                size="icon-sm"
                tabIndex={-1}
                type="button"
                variant="ghost"
            >
                <MoreHorizontal />
            </Button>
        </div>
    );
}

function sortedRows(
    history: StoredAssessment[],
    mode: SortMode,
): StoredAssessment[] {
    switch (mode) {
        case SortMode.Grade: {
            return history.toSorted((a, b) => {
                const ga = GRADE_ORDER[a.grade] ?? 99;
                const gb = GRADE_ORDER[b.grade] ?? 99;
                return ga === gb
                    ? new Date(b.createdAt).getTime() -
                          new Date(a.createdAt).getTime()
                    : ga - gb;
            });
        }
        case SortMode.Newest: {
            return history;
        }
        case SortMode.Oldest: {
            return history.toReversed();
        }
    }
}
