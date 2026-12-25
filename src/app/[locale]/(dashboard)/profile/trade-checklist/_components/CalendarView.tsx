'use client';

import {
    ChevronLeft,
    ChevronRight,
    ListChecks,
    type LucideIcon,
} from 'lucide-react';
import { useMemo } from 'react';

import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { Thing, THING_ICON } from '~/components/thingIcons';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import {
    calendarWeeks,
    dateKey,
    hasOutcome,
    type LightAssessment,
    tradeTotals,
} from '~/lib/trading/analytics';
import { cn } from '~/lib/utilities';

import { CalendarHeatmap } from './calendar/CalendarHeatmap';
import { DayOfWeekChart } from './calendar/DayOfWeekChart';
import { StreaksPanel } from './calendar/StreaksPanel';

interface CalendarViewProperties {
    assessments: LightAssessment[];
    month: string;
    today: string;
}

export function CalendarView({
    assessments,
    month,
    today,
}: CalendarViewProperties) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const weeks = useMemo(
        () => (isPending ? [] : calendarWeeks(month, assessments)),
        [assessments, isPending, month],
    );
    const totals = tradeTotals(weeks.map((week) => week.totals));
    const thisMonth = monthOf(today);
    const firstMonth = useMemo(
        () =>
            assessments
                .map(({ createdAt }) => monthOf(dateKey(createdAt)))
                .reduce((a, b) => (a < b ? a : b), thisMonth),
        [assessments, thisMonth],
    );

    if (!isPending && assessments.length === 0) {
        return (
            <EmptyStatePanel
                action={
                    <Button asChild>
                        <Link href={routes.tradeChecklist.index}>
                            <ListChecks data-icon="inline-start" />
                            {t('shared.runChecklist')}
                        </Link>
                    </Button>
                }
                description={t('calendar.emptyDescription')}
                icon={THING_ICON[Thing.Trade]}
                title={t('shared.noAssessmentsYet')}
            />
        );
    }

    return (
        <div
            className={cn(
                'app-trade-checklist__calendar-view',
                'flex flex-col gap-6',
            )}
        >
            <ToolPanel
                actions={
                    <>
                        {month !== thisMonth && (
                            <Button asChild variant="outline">
                                <Link
                                    href={routes.tradeChecklist.calendar}
                                    scroll={false}
                                >
                                    {t('calendar.today')}
                                </Link>
                            </Button>
                        )}
                        <MonthArrow
                            icon={ChevronLeft}
                            label={t('calendar.previousMonth')}
                            month={
                                month > firstMonth
                                    ? shiftMonth(month, -1)
                                    : null
                            }
                        />
                        <MonthArrow
                            icon={ChevronRight}
                            label={t('calendar.nextMonth')}
                            month={
                                month < thisMonth ? shiftMonth(month, 1) : null
                            }
                        />
                    </>
                }
                description={
                    isPending ? (
                        <SkeletonText className="w-32" />
                    ) : totals.total === 0 ? (
                        t('calendar.emptyMonth')
                    ) : (
                        [
                            t('calendar.tradeCount', { count: totals.total }),
                            ...(totals.withR > 0
                                ? [
                                      t('calendar.monthResult', {
                                          result: format.r(totals.rSum, 1),
                                      }),
                                  ]
                                : []),
                        ].join(' · ')
                    )
                }
                title={
                    isPending ? (
                        <SkeletonText className="w-28" />
                    ) : (
                        format.monthTitle(month)
                    )
                }
            >
                <CalendarHeatmap today={today} weeks={weeks} />
            </ToolPanel>

            {(isPending || assessments.some((row) => hasOutcome(row))) && (
                <>
                    <StreaksPanel assessments={assessments} />
                    <ToolPanel title={t('calendar.dayOfWeekTitle')}>
                        <DayOfWeekChart assessments={assessments} />
                    </ToolPanel>
                </>
            )}
        </div>
    );
}

export function PendingCalendar() {
    return (
        <PendingPage>
            <CalendarView assessments={[]} month="" today="" />
        </PendingPage>
    );
}

function MonthArrow({
    icon: Icon,
    label,
    month,
}: {
    readonly icon: LucideIcon;
    readonly label: string;
    readonly month: null | string;
}) {
    return month === null ? (
        <Button
            aria-label={label}
            className="size-10 md:size-9"
            disabled
            size="icon"
            type="button"
            variant="outline"
        >
            <Icon />
        </Button>
    ) : (
        <Button
            asChild
            className="size-10 md:size-9"
            size="icon"
            variant="outline"
        >
            <Link aria-label={label} href={`?month=${month}`} scroll={false}>
                <Icon />
            </Link>
        </Button>
    );
}

function monthOf(day: string): string {
    return day.slice(0, 7);
}

function shiftMonth(month: string, delta: number): string {
    const [yString, mString] = month.split('-', 2);
    const y = Number(yString);
    const m = Number(mString);
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}
