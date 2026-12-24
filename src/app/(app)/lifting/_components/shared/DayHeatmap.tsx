'use client';

import { eachDayOfInterval, getDay } from 'date-fns';
import { type ReactNode } from 'react';

import { HEAT_LEVEL_CLASS } from '~/app/(app)/lifting/_components/shared/heatLevelClass';
import { Skeleton } from '~/components/ui/skeleton';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { formatDisplayDate } from '~/lib/format';
import { type WeekStart } from '~/lib/lifting/types';
import { localIsoDate } from '~/lib/localDate';
import { cn } from '~/lib/utilities';

const DAYS_PER_WEEK = 7;

const WEEKDAYS_FROM: Readonly<
    Record<WeekStart, readonly { day: string; label: string }[]>
> = {
    mon: [
        { day: 'mon', label: 'Mon' },
        { day: 'tue', label: '' },
        { day: 'wed', label: 'Wed' },
        { day: 'thu', label: '' },
        { day: 'fri', label: 'Fri' },
        { day: 'sat', label: '' },
        { day: 'sun', label: '' },
    ],
    sun: [
        { day: 'sun', label: '' },
        { day: 'mon', label: 'Mon' },
        { day: 'tue', label: '' },
        { day: 'wed', label: 'Wed' },
        { day: 'thu', label: '' },
        { day: 'fri', label: 'Fri' },
        { day: 'sat', label: '' },
    ],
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
    readonly describe: (value: number) => ReactNode;
    readonly weeks: HeatmapDays['weeks'];
    readonly weekStart: WeekStart;
}) {
    return (
        <TooltipProvider delayDuration={100}>
            <div className="flex flex-col gap-2">
                <div className="flex flex-row-reverse overflow-x-auto">
                    <div className="flex min-w-full shrink-0 gap-1">
                        <div
                            aria-hidden
                            className="sticky left-0 z-10 grid grid-rows-7 gap-1 bg-card pr-1 type-micro text-muted-foreground"
                        >
                            {WEEKDAYS_FROM[weekStart].map(({ day, label }) => (
                                <span
                                    className="flex items-center leading-none"
                                    data-slot="heatmap-weekday"
                                    key={day}
                                >
                                    {label}
                                </span>
                            ))}
                        </div>
                        {weeks.map((week, wi) => (
                            <div
                                className="flex min-w-3 flex-1 flex-col gap-1"
                                key={wi}
                            >
                                {week.map((cell, di) =>
                                    cell ? (
                                        <Tooltip key={cell.date}>
                                            <TooltipTrigger asChild>
                                                <div
                                                    className={cn(
                                                        'aspect-square rounded-sm',
                                                        HEAT_LEVEL_CLASS[
                                                            cell.level
                                                        ],
                                                    )}
                                                    data-date={cell.date}
                                                />
                                            </TooltipTrigger>
                                            <TooltipContent
                                                className="text-xs"
                                                side="top"
                                            >
                                                {formatDisplayDate(cell.date)} ·{' '}
                                                {describe(cell.value)}
                                            </TooltipContent>
                                        </Tooltip>
                                    ) : (
                                        <div
                                            className="aspect-square"
                                            key={`pad-${wi}-${di}`}
                                        />
                                    ),
                                )}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex items-center justify-end gap-1 type-micro text-muted-foreground">
                    <span>Less</span>
                    {HEAT_LEVEL_CLASS.map((c, index) => (
                        <span
                            className={cn('size-3 rounded-sm', c)}
                            key={index}
                        />
                    ))}
                    <span>More</span>
                </div>
            </div>
        </TooltipProvider>
    );
}

export function DayHeatmapSkeleton() {
    return <Skeleton className="h-24 w-full rounded-md" />;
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

function heatLevel(value: number, max: number): number {
    if (value <= 0 || max <= 0) return 0;
    const share = value / max;
    if (share < 0.25) return 1;
    if (share < 0.5) return 2;
    return share < 0.75 ? 3 : 4;
}
