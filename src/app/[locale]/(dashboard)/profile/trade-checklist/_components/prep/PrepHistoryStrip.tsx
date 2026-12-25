'use client';

import type { DailyPreparationRow } from '~/lib/schemas/tradingRows';

import { useIsPagePending } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
import {
    EMPTY_HEAT_CLASS,
    HEAT_STEP_CLASSES,
    HeatScale,
} from '~/components/ui/heat-scale';
import { HeatTip } from '~/components/ui/heat-tip';
import { Skeleton } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { dayOfWeek } from '~/lib/trading/analytics';
import { PREP_CHECK_KEYS } from '~/lib/trading/types';
import { cn } from '~/lib/utilities';

const SHOWN_DAYS = 30;
const DAYS_PER_WEEK = 7;
const MS_PER_DAY = 86_400_000;
const SATURDAY = 6;
const SUNDAY = 0;
const MAX_PREP_SCORE = 100;

const MONDAY_FIRST = [1, 2, 3, 4, 5, SATURDAY, SUNDAY] as const;

const LEGEND_STEPS = HEAT_STEP_CLASSES.filter((_, index) => index % 2 === 1);

const DAY_CLASS =
    'app-trade-checklist__prep-history-day h-10 min-w-0 w-full rounded-lg';

const PREP_SCORE_SCALE = HeatScale.between(0, MAX_PREP_SCORE);

export function PrepHistoryStrip({
    history,
    onSelect,
    selectedDate,
    today,
}: {
    readonly history: readonly DailyPreparationRow[];
    readonly onSelect: (date: string) => void;
    readonly selectedDate: string;
    readonly today: string;
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const scores = new Map(history.map(({ date, score }) => [date, score]));
    const days = isPending ? [] : lastDays(today);
    const [firstDay] = days;

    return (
        <div className="flex flex-col gap-4">
            <div className="app-trade-checklist__prep-history-strip grid grid-cols-7 gap-1.5">
                {MONDAY_FIRST.map((weekday) => (
                    <span
                        className="text-center text-xs text-ink-muted"
                        key={weekday}
                    >
                        {format.weekday(weekday)}
                    </span>
                ))}
                {isPending &&
                    Array.from({ length: SHOWN_DAYS }, (_, index) => (
                        <Skeleton className={DAY_CLASS} key={index} />
                    ))}
                {days.map((day) => {
                    const score = scores.get(day);
                    const isSelected = day === selectedDate;
                    const isToday = day === today;
                    const dayNumber = Number(day.slice(-2));
                    const text = {
                        date: format.date(day),
                        score:
                            score === undefined
                                ? t('prep.noPrep')
                                : t('prep.done', {
                                      done: Math.round(
                                          (score / MAX_PREP_SCORE) *
                                              PREP_CHECK_KEYS.length,
                                      ),
                                      total: PREP_CHECK_KEYS.length,
                                  }),
                    };
                    return (
                        <HeatTip
                            key={day}
                            side="bottom"
                            text={t('prep.dayScore', text)}
                        >
                            <Button
                                aria-current={isToday ? 'date' : undefined}
                                aria-label={t('prep.dayScoreLabel', text)}
                                aria-pressed={isSelected}
                                className={cn(
                                    DAY_CLASS,
                                    'max-md:min-h-0 px-0 text-xs tabular-nums ring-inset',
                                    score === undefined
                                        ? cn(
                                              isWeekend(day)
                                                  ? 'border border-transparent'
                                                  : EMPTY_HEAT_CLASS,
                                              'text-ink-muted',
                                          )
                                        : PREP_SCORE_SCALE.tileClassName(score),
                                    isToday && 'font-bold underline',
                                    isSelected &&
                                        'ring-2 ring-foreground ring-offset-0',
                                )}
                                data-state={isSelected ? 'selected' : 'idle'}
                                onClick={() => onSelect(day)}
                                style={
                                    day === firstDay
                                        ? { gridColumnStart: columnOf(day) }
                                        : undefined
                                }
                                type="button"
                                variant={null}
                            >
                                {dayNumber === 1 || day === firstDay ? (
                                    <span className="max-md:w-min max-md:leading-tight max-md:whitespace-normal">
                                        {format.dayMonth(day)}
                                    </span>
                                ) : (
                                    dayNumber
                                )}
                            </Button>
                        </HeatTip>
                    );
                })}
            </div>
            <div
                aria-hidden
                className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted"
            >
                <span className="flex items-center gap-1.5">
                    <span className={cn('size-4 rounded', EMPTY_HEAT_CLASS)} />
                    {t('prep.noPrep')}
                </span>
                <span className="flex items-center gap-1.5">
                    {t('prep.less')}
                    {LEGEND_STEPS.map((step) => (
                        <span
                            className={cn('size-4 rounded', step)}
                            key={step}
                        />
                    ))}
                    {t('prep.more')}
                </span>
            </div>
        </div>
    );
}

function columnOf(day: string): number {
    return ((dayOfWeek(day, 'UTC') + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK) + 1;
}

function isWeekend(day: string): boolean {
    const weekday = dayOfWeek(day, 'UTC');
    return weekday === SATURDAY || weekday === SUNDAY;
}

function lastDays(today: string): string[] {
    const end = Date.parse(today);
    return Array.from({ length: SHOWN_DAYS }, (_, index) =>
        new Date(end - (SHOWN_DAYS - 1 - index) * MS_PER_DAY)
            .toISOString()
            .slice(0, 10),
    );
}
