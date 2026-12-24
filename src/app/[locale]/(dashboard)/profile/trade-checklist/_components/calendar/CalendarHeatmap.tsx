'use client';

import { useMemo } from 'react';

import { GradeTile } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AssessmentBadges';
import { useIsPagePending } from '~/components/PendingPage';
import { SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { type Translator } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { routes, withQuery } from '~/lib/site/routes';
import {
    type DayCell,
    dayCellGrid,
    type LightAssessment,
} from '~/lib/trading/analytics';
import { cn } from '~/lib/utilities';

const WEEKDAYS_FROM_MONDAY: readonly number[] = [1, 2, 3, 4, 5, 6, 0];

const DAYS_PER_WEEK = 7;

const PENDING_WEEKS = 5;

const DAY_CLASS =
    'flex h-12 flex-col justify-between gap-1 rounded-sm border p-1 transition-colors md:h-24 md:rounded-lg md:p-2.5';

interface CalendarHeatmapProperties {
    assessments: LightAssessment[];
    month: string;
}

export function CalendarHeatmap({
    assessments,
    month,
}: CalendarHeatmapProperties) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const weeks = useMemo(
        () => (isPending ? [] : dayCellGrid(month, assessments)),
        [assessments, isPending, month],
    );

    return (
        <div
            className={cn(
                'app-trade-checklist__calendar-heatmap',
                'flex flex-col gap-2',
            )}
        >
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
                {WEEKDAYS_FROM_MONDAY.map((day) => (
                    <div className="py-1" key={day}>
                        {format.weekday(day)}
                    </div>
                ))}
            </div>
            <div className="flex flex-col gap-1">
                {isPending && <PendingWeeks />}
                {weeks.map((week, wi) => (
                    <div className="grid grid-cols-7 gap-1" key={wi}>
                        {week.map((cell) => {
                            const dayNumber = Number(
                                cell.date.split('-', 3)[2],
                            );
                            const isTraded = cell.total > 0 && cell.inMonth;
                            const inner = (
                                <div
                                    className={cn(
                                        DAY_CLASS,
                                        isTraded
                                            ? 'border-line-strong bg-muted/40 group-hover:border-ink-muted/60 group-hover:bg-muted/60'
                                            : 'border-line',
                                        !cell.inMonth &&
                                            'border-transparent opacity-40',
                                    )}
                                >
                                    <div className="flex items-start justify-between gap-1">
                                        <span
                                            className={cn(
                                                'font-mono text-xs tabular-nums',
                                                isTraded
                                                    ? 'text-foreground'
                                                    : 'text-muted-foreground',
                                            )}
                                        >
                                            {dayNumber}
                                        </span>
                                        {isTraded && (
                                            <span className="hidden text-xs text-muted-foreground lg:inline">
                                                {t('calendar.tradeCount', {
                                                    count: cell.total,
                                                })}
                                            </span>
                                        )}
                                    </div>
                                    {isTraded && (
                                        <div className="flex items-end justify-between gap-1">
                                            {cell.bestGrade !== null && (
                                                <GradeTile
                                                    className="size-6 rounded-md text-xs md:size-8 md:rounded-lg md:text-base"
                                                    grade={cell.bestGrade}
                                                />
                                            )}
                                            <span className="hidden font-mono text-xs text-muted-foreground tabular-nums md:inline">
                                                {tally(t, cell)}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            );
                            return isTraded ? (
                                <Link
                                    aria-label={t('calendar.dayLabel', {
                                        date: format.date(cell.date),
                                        trades: t('calendar.tradeCount', {
                                            count: cell.total,
                                        }),
                                    })}
                                    className={cn(
                                        'app-trade-checklist__calendar-day-link',
                                        'group rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 md:rounded-lg',
                                    )}
                                    href={withQuery(
                                        routes.tradeChecklist.journal,
                                        { date: cell.date },
                                    )}
                                    key={cell.date}
                                >
                                    {inner}
                                </Link>
                            ) : (
                                <div key={cell.date}>{inner}</div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
}

function PendingWeeks() {
    return Array.from({ length: PENDING_WEEKS }, (_, week) => (
        <div className="grid grid-cols-7 gap-1" key={week}>
            {Array.from({ length: DAYS_PER_WEEK }, (_, day) => (
                <div className={cn(DAY_CLASS, 'border-line')} key={day}>
                    <SkeletonText className="w-4" />
                </div>
            ))}
        </div>
    ));
}

function tally(t: Translator<'tradeChecklist'>, cell: DayCell): string {
    return [
        cell.wins > 0 ? t('calendar.tallyWins', { count: cell.wins }) : null,
        cell.losses > 0
            ? t('calendar.tallyLosses', { count: cell.losses })
            : null,
        cell.breakevens > 0
            ? t('calendar.tallyBreakevens', { count: cell.breakevens })
            : null,
    ]
        .filter((part) => part !== null)
        .join(' ');
}
