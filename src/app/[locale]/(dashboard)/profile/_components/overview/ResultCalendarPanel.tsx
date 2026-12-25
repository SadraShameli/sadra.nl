import { SkeletonText } from '~/components/ui/skeleton';
import {
    type OverviewAssessment,
    resultCalendar,
    type ResultCell,
} from '~/lib/dashboard';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes, withQuery } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import { OverviewPanel } from './OverviewPanel';

const PENDING_WEEKS = 5;
const TRADING_DAYS = 5;
const DAYS_PER_WEEK = 7;
const STRONG_DAY_R = 3;
const FAINT_SHARE = 8;
const STRONG_SHARE = 22;

const CELL_CLASS =
    'flex h-9 items-center justify-center rounded-md border border-line text-xs md:text-sm';
const TODAY_CLASS = 'border-ink-muted';
const GRID_CLASS = {
    week: 'grid grid-cols-[2.5rem_repeat(5,minmax(0,1fr))] items-center gap-1 md:grid-cols-[4rem_repeat(5,minmax(0,1fr))] md:gap-1.5',
    withWeekend:
        'grid grid-cols-[2.5rem_repeat(7,minmax(0,1fr))] items-center gap-1 md:grid-cols-[4rem_repeat(7,minmax(0,1fr))] md:gap-1.5',
} as const;

export function ResultCalendarPanel({
    assessments,
    now,
}: {
    readonly assessments: readonly OverviewAssessment[];
    readonly now: Date | null;
}) {
    const { format, t } = useText('profile.overview.calendar');
    const calendar = now === null ? null : resultCalendar(assessments, now);
    const dayCount = calendar?.dayCount ?? TRADING_DAYS;
    const gridClass =
        GRID_CLASS[dayCount === TRADING_DAYS ? 'week' : 'withWeekend'];
    return (
        <OverviewPanel
            description={t('description')}
            href={routes.tradeChecklist.calendar}
            title={t('title')}
        >
            <div className="flex flex-col gap-1.5">
                <div aria-hidden className={gridClass}>
                    <span />
                    {Array.from({ length: dayCount }, (_, day) => (
                        <span
                            className="text-center text-xs text-ink-muted"
                            key={day}
                        >
                            {format.weekday((day + 1) % DAYS_PER_WEEK)}
                        </span>
                    ))}
                </div>
                {calendar === null
                    ? Array.from({ length: PENDING_WEEKS }, (_, week) => (
                          <div className={gridClass} key={week}>
                              <SkeletonText className="w-10 text-xs" />
                              {Array.from({ length: dayCount }, (_day, day) => (
                                  <span className={CELL_CLASS} key={day} />
                              ))}
                          </div>
                      ))
                    : calendar.weeks.map(({ days, monday }) => (
                          <div className={gridClass} key={monday}>
                              <span className="text-xs whitespace-nowrap text-ink-muted">
                                  {format.dayMonth(monday)}
                              </span>
                              {days.map((cell) => (
                                  <DayCell cell={cell} key={cell.date} />
                              ))}
                          </div>
                      ))}
            </div>
        </OverviewPanel>
    );
}

function DayCell({ cell }: { readonly cell: ResultCell }) {
    const { format, t } = useText('profile.overview.calendar');
    const { date, isToday, resultR, tradeCount } = cell;
    const className = cn(CELL_CLASS);
    if (tradeCount === 0)
        return (
            <span className={cn(className, isToday && TODAY_CLASS)}>
                <span className="sr-only">
                    {t('noTrades', { date: format.dayMonth(date) })}
                </span>
            </span>
        );
    const result = resultR === null ? '-' : format.r(resultR, 1);
    return (
        <Link
            aria-label={
                resultR === null
                    ? t('noResult', {
                          count: tradeCount,
                          date: format.dayMonth(date),
                      })
                    : t('day', { date: format.dayMonth(date), result })
            }
            className={cn(
                className,
                'transition-colors hover:border-ink focus-camel motion-reduce:transition-none',
                resultR !== null && resultR > 0
                    ? 'border-transparent font-medium text-ink'
                    : 'text-ink',
                isToday && TODAY_CLASS,
            )}
            href={withQuery(routes.tradeChecklist.journal, { date })}
            style={{
                background: resultR === null ? undefined : fillOf(resultR),
            }}
        >
            <span className="md:hidden">
                {resultR === null ? result : format.signed(resultR, 1)}
            </span>
            <span className="max-md:hidden">{result}</span>
        </Link>
    );
}

function fillOf(resultR: number): string | undefined {
    if (resultR === 0) return undefined;
    const strength = Math.min(Math.abs(resultR) / STRONG_DAY_R, 1);
    const share = FAINT_SHARE + strength * (STRONG_SHARE - FAINT_SHARE);
    const shade = `color-mix(in oklab, var(--ink) ${String(Math.round(share))}%, transparent)`;
    return resultR > 0
        ? shade
        : `repeating-linear-gradient(135deg, ${shade} 0 2px, transparent 2px 6px)`;
}
