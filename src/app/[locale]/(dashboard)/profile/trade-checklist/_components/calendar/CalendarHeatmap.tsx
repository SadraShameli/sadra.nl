'use client';

import { type ReactNode } from 'react';

import { gradeText } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AssessmentBadges';
import { resultParts } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/tradeText';
import { useIsPagePending } from '~/components/PendingPage';
import { SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { routes, withQuery } from '~/lib/site/routes';
import {
    type CalendarWeek,
    type DayCell,
    dayOfWeek,
    type TradeTotals,
} from '~/lib/trading/analytics';
import { cn } from '~/lib/utilities';

const WEEKDAYS: readonly number[] = [1, 2, 3, 4, 5];

const PENDING_WEEKS = 5;

const ROW_CLASS = 'grid grid-cols-6 gap-1';

const CELL_CLASS =
    'flex h-full min-h-16 min-w-0 flex-col gap-0.5 rounded-sm border p-1 text-xs md:min-h-24 md:justify-between md:rounded-lg md:p-2.5';

const LINK_CLASS =
    'group rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 md:rounded-lg';

const RESULT_CLASS =
    'text-xs font-medium text-ink tabular-nums md:text-lg/6 md:font-semibold';

export function CalendarHeatmap({
    today,
    weeks,
}: {
    readonly today: string;
    readonly weeks: readonly CalendarWeek[];
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();

    return (
        <div
            className={cn(
                'app-trade-checklist__calendar-heatmap',
                'flex min-h-92 flex-col gap-1 md:min-h-132',
            )}
        >
            <div className={cn(ROW_CLASS, 'text-xs text-muted-foreground')}>
                {[
                    ...WEEKDAYS.map((day) => format.weekday(day)),
                    t('calendar.week'),
                ].map((name) => (
                    <div
                        className="border border-transparent p-1 md:px-2.5"
                        key={name}
                    >
                        {name}
                    </div>
                ))}
            </div>
            {isPending
                ? Array.from({ length: PENDING_WEEKS }, (_, week) => (
                      <PendingWeek key={week} />
                  ))
                : weeks.map(({ days, totals, weekend }) => (
                      <div className={ROW_CLASS} key={days[0]?.date}>
                          {days.map((cell) => (
                              <Day
                                  cell={cell}
                                  isToday={cell.date === today}
                                  key={cell.date}
                              />
                          ))}
                          <WeekTotal totals={totals} weekend={weekend} />
                      </div>
                  ))}
        </div>
    );
}

function Day({
    cell,
    isToday,
}: {
    readonly cell: DayCell;
    readonly isToday: boolean;
}) {
    const text = useText('tradeChecklist');
    const { format, t } = text;
    const isTraded = cell.total > 0 && cell.inMonth;
    const parts = resultParts(text, cell);
    const result = cell.withR > 0 ? format.r(cell.rSum, 1) : null;
    const content = (
        <div
            className={cn(
                CELL_CLASS,
                isTraded
                    ? 'border-line-strong bg-muted/40 transition-colors group-hover:border-ink-muted/60 group-hover:bg-muted/60'
                    : 'border-line',
                !cell.inMonth && 'border-transparent opacity-40',
                isToday && cell.inMonth && 'border-foreground',
            )}
        >
            <div className="flex items-baseline justify-between gap-1">
                <span
                    className={cn(
                        'tabular-nums',
                        isTraded || isToday
                            ? 'text-foreground'
                            : 'text-muted-foreground',
                        isToday && cell.inMonth && 'font-semibold',
                    )}
                >
                    {dayNumber(cell)}
                </span>
                {isTraded && cell.bestGrade !== null && (
                    <span className="text-muted-foreground">
                        {cell.total > 1 && (
                            <span className="max-md:hidden">
                                {t('calendar.best')}{' '}
                            </span>
                        )}
                        {gradeText(cell.bestGrade)}
                    </span>
                )}
            </div>
            {isTraded && (
                <>
                    {result !== null && (
                        <span className={RESULT_CLASS}>{result}</span>
                    )}
                    {result !== null && cell.open > 0 && (
                        <span
                            className="text-muted-foreground md:hidden"
                            data-slot="day-open"
                        >
                            {t('calendar.tallyOpen', { count: cell.open })}
                        </span>
                    )}
                    <span
                        className={cn(
                            'text-pretty text-muted-foreground',
                            result !== null && 'max-md:hidden',
                        )}
                    >
                        {parts.join(', ')}
                    </span>
                </>
            )}
        </div>
    );
    return isTraded ? (
        <DayLink cell={cell} isToday={isToday}>
            {content}
        </DayLink>
    ) : (
        <div aria-current={isToday ? 'date' : undefined}>{content}</div>
    );
}

function dayLabel(text: TextContext<'tradeChecklist'>, cell: DayCell): string {
    const { format, t } = text;
    const details = [
        t('calendar.tradeCount', { count: cell.total }),
        ...resultParts(text, cell),
        ...(cell.withR > 0 ? [format.r(cell.rSum, 1)] : []),
        ...(cell.bestGrade === null
            ? []
            : [
                  t('calendar.bestGrade', {
                      grade: gradeText(cell.bestGrade),
                  }),
              ]),
    ];
    return t('calendar.dayLabel', {
        date: format.date(cell.date),
        trades: details.join(', '),
    });
}

function DayLink({
    cell,
    children,
    className = LINK_CLASS,
    isToday = false,
}: {
    readonly cell: DayCell;
    readonly children: ReactNode;
    readonly className?: string;
    readonly isToday?: boolean;
}) {
    const text = useText('tradeChecklist');
    return (
        <Link
            aria-current={isToday ? 'date' : undefined}
            aria-label={dayLabel(text, cell)}
            className={cn('app-trade-checklist__calendar-day-link', className)}
            href={withQuery(routes.tradeChecklist.journal, { date: cell.date })}
        >
            {children}
        </Link>
    );
}

function dayNumber({ date }: DayCell): number {
    return Number(date.slice(-2));
}

function PendingWeek() {
    return (
        <div className={ROW_CLASS}>
            {WEEKDAYS.map((day) => (
                <div className={cn(CELL_CLASS, 'border-line')} key={day}>
                    <SkeletonText className="w-4" />
                </div>
            ))}
            <div className={cn(CELL_CLASS, 'border-transparent')}>
                <SkeletonText className="w-8" />
            </div>
        </div>
    );
}

function WeekTotal({
    totals,
    weekend,
}: {
    readonly totals: TradeTotals;
    readonly weekend: readonly DayCell[];
}) {
    const { format, t } = useText('tradeChecklist');
    return (
        <div
            className={cn(
                CELL_CLASS,
                'border-transparent md:justify-start md:gap-3',
            )}
        >
            {totals.total > 0 && (
                <>
                    <span className="text-muted-foreground max-md:hidden">
                        {t('calendar.tradeCount', { count: totals.total })}
                    </span>
                    {totals.withR > 0 && (
                        <span className={RESULT_CLASS}>
                            {format.r(totals.rSum, 1)}
                        </span>
                    )}
                </>
            )}
            {weekend.map((cell) => (
                <DayLink
                    cell={cell}
                    className="relative rounded-sm text-muted-foreground underline underline-offset-2 outline-none before:absolute before:-inset-1 hover:text-ink focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    key={cell.date}
                >
                    {format.weekday(dayOfWeek(`${cell.date}T12:00:00Z`))}{' '}
                    {dayNumber(cell)}
                </DayLink>
            ))}
        </div>
    );
}
