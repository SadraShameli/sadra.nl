'use client';

import { eachDayOfInterval, getDay } from 'date-fns';
import { type ComponentProps, type ReactNode } from 'react';

import { HEAT_LEVEL_CLASS } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/heatLevelClass';
import { WEEKDAY_HINTS } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/weekdayHints';
import { HeatTip } from '~/components/ui/heat-tip';
import { TooltipProvider } from '~/components/ui/tooltip';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import { type WeekStart } from '~/lib/lifting/types';
import { localIsoDate } from '~/lib/localDate';
import { cn } from '~/lib/utilities';

const DAYS_PER_WEEK = 7;
const MIN_WEEKS_PER_NAME = 3;

const WEEKDAYS_FROM: Readonly<Record<WeekStart, readonly number[]>> = {
    mon: [1, 2, 3, 4, 5, 6, 0],
    sun: [0, 1, 2, 3, 4, 5, 6],
};

export interface HeatmapDays {
    readonly hasAny: boolean;
    readonly weeks: readonly (readonly (HeatmapDay | null)[])[];
}

interface HeatmapDay {
    readonly date: string;
    readonly level: number;
    readonly value: number;
}

export function DayHeatmap({
    describe,
    weeks,
    weekStart,
}: {
    readonly describe: (day: { date: string; value: number }) => string;
    readonly weeks: HeatmapDays['weeks'];
    readonly weekStart: WeekStart;
}) {
    const { format } = useText('lifting');
    const names = monthNames(format, weeks);
    return (
        <HeatmapFrame weekStart={weekStart}>
            {weeks.map((week, wi) => (
                <div className="flex min-w-3 flex-1 flex-col gap-1" key={wi}>
                    <MonthName isLast={wi === weeks.length - 1}>
                        {names[wi]}
                    </MonthName>
                    {week.map((cell, di) =>
                        cell ? (
                            <HeatTip
                                key={cell.date}
                                text={describe({
                                    date: format.date(cell.date),
                                    value: cell.value,
                                })}
                            >
                                <div
                                    className={cn(
                                        'aspect-square rounded-sm',
                                        HEAT_LEVEL_CLASS[cell.level],
                                    )}
                                    data-date={cell.date}
                                />
                            </HeatTip>
                        ) : (
                            <div
                                className="aspect-square"
                                key={`pad-${wi}-${di}`}
                            />
                        ),
                    )}
                </div>
            ))}
        </HeatmapFrame>
    );
}

export function EmptyDayHeatmap({
    children,
    ...properties
}: ComponentProps<typeof PendingDayHeatmap> & {
    readonly children: ReactNode;
}) {
    return (
        <div className="grid items-center *:[grid-area:1/1]">
            <div className="invisible min-w-0">
                <PendingDayHeatmap {...properties} />
            </div>
            {children}
        </div>
    );
}

export function heatmapDays({
    from,
    to,
    valueByDate,
    weekStart,
}: {
    readonly from: Date;
    readonly to: Date;
    readonly valueByDate: ReadonlyMap<string, number>;
    readonly weekStart: WeekStart;
}): HeatmapDays {
    const days = eachDayOfInterval({ end: to, start: from }).map((day) => {
        const date = localIsoDate(day);
        return { date, value: valueByDate.get(date) ?? 0 };
    });
    const max = Math.max(0, ...days.map(({ value }) => value));
    const weekday = getDay(from);
    const padding = weekStart === 'sun' ? weekday : (weekday + 6) % 7;
    const cells: (HeatmapDay | null)[] = [
        ...Array.from({ length: padding }, () => null),
        ...days.map((day) => ({ ...day, level: heatLevel(day.value, max) })),
    ];
    while (cells.length % DAYS_PER_WEEK !== 0) cells.push(null);
    return {
        hasAny: max > 0,
        weeks: Array.from(
            { length: cells.length / DAYS_PER_WEEK },
            (_, index) =>
                cells.slice(index * DAYS_PER_WEEK, (index + 1) * DAYS_PER_WEEK),
        ),
    };
}

export function PendingDayHeatmap({
    weekCount,
    weekStart,
}: {
    readonly weekCount: number;
    readonly weekStart: WeekStart;
}) {
    return (
        <HeatmapFrame weekStart={weekStart}>
            {Array.from({ length: weekCount }, (_week, week) => (
                <div
                    className="flex min-w-3 flex-1 animate-pulse flex-col gap-1"
                    data-slot="skeleton"
                    key={week}
                >
                    <MonthName />
                    {WEEKDAYS_FROM[weekStart].map((day) => (
                        <div
                            className={cn(
                                'aspect-square rounded-sm',
                                HEAT_LEVEL_CLASS[0],
                            )}
                            key={day}
                        />
                    ))}
                </div>
            ))}
        </HeatmapFrame>
    );
}

function heatLevel(value: number, max: number): number {
    if (value <= 0 || max <= 0) return 0;
    const share = value / max;
    if (share < 0.25) return 1;
    if (share < 0.5) return 2;
    return share < 0.75 ? 3 : 4;
}

function HeatmapFrame({
    children,
    weekStart,
}: {
    readonly children: ReactNode;
    readonly weekStart: WeekStart;
}) {
    const { format, t } = useText('lifting');
    return (
        <TooltipProvider delayDuration={100}>
            <div className="flex flex-col gap-2">
                <div className="flex flex-row-reverse overflow-x-auto">
                    <div className="flex min-w-full shrink-0 gap-1">
                        <div
                            aria-hidden
                            className="sticky left-0 z-10 grid grid-rows-[1rem_repeat(7,minmax(0,1fr))] gap-1 bg-card pr-1 type-micro text-muted-foreground"
                        >
                            <span />
                            {WEEKDAYS_FROM[weekStart].map((day) => (
                                <span
                                    className="flex items-center leading-none"
                                    data-slot="heatmap-weekday"
                                    key={day}
                                >
                                    {WEEKDAY_HINTS.includes(day) &&
                                        format.weekday(day)}
                                </span>
                            ))}
                        </div>
                        {children}
                    </div>
                </div>
                <div className="flex items-center justify-end gap-1 type-micro text-muted-foreground">
                    <span>{t('shared.less')}</span>
                    {HEAT_LEVEL_CLASS.map((c, index) => (
                        <span
                            className={cn('size-3 rounded-sm', c)}
                            data-slot="heatmap-step"
                            key={index}
                        />
                    ))}
                    <span>{t('shared.more')}</span>
                </div>
            </div>
        </TooltipProvider>
    );
}

function MonthName({
    children,
    isLast = false,
}: {
    readonly children?: string;
    readonly isLast?: boolean;
}) {
    return (
        <span
            aria-hidden
            className={cn(
                'flex h-4 w-0 text-xs/4 whitespace-nowrap text-ink-muted',
                isLast && 'ml-auto justify-end',
            )}
            data-slot={children === undefined ? undefined : 'heatmap-month'}
        >
            {children}
        </span>
    );
}

function monthNames(
    { dayMonth }: LocaleFormat,
    weeks: HeatmapDays['weeks'],
): (string | undefined)[] {
    const starts = weeks.map((week) =>
        week.find((day) => day?.date.endsWith('-01')),
    );
    const isFirstNamed = starts
        .slice(0, MIN_WEEKS_PER_NAME)
        .every((start) => start === undefined);
    const first = isFirstNamed ? weeks[0]?.find((day) => day !== null) : null;
    return starts.map((start, index) => {
        const day = start ?? (index === 0 ? first : null);
        return day ? dayMonth(day.date) : undefined;
    });
}
