'use client';

import {
    min as earliestOf,
    endOfMonth,
    max as latestOf,
    startOfDay,
    startOfMonth,
    startOfYear,
    subDays,
    subMonths,
} from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import * as React from 'react';
import { type DateRange } from 'react-day-picker';

import { Button } from '~/components/ui/button';
import { Calendar, type CalendarWeekStart } from '~/components/ui/calendar';
import { FIELD_SURFACE_CLASS } from '~/components/ui/field-surface';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import {
    CALENDAR_POPOVER_CLASS,
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';
import {
    Sheet,
    SheetContent,
    SheetSide,
    SheetTitle,
} from '~/components/ui/sheet';
import { useDoesMediaMatch } from '~/components/useDoesMediaMatch';
import { useIsClient } from '~/components/useIsClient';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate, parseLocalDate } from '~/lib/localDate';
import { cn } from '~/lib/utilities';

export enum DateSpan {
    Any = 'any',
    Past = 'past',
}

enum QuickRange {
    Last7Days = 'last7Days',
    Last30Days = 'last30Days',
    LastMonth = 'lastMonth',
    ThisMonth = 'thisMonth',
    ThisYear = 'thisYear',
}

interface DatePickerProperties {
    align?: 'center' | 'end' | 'start';
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
    className?: string;
    disabled?: boolean;
    id?: string;
    maxDate?: Date;
    minDate?: Date;
    onChange: (date: Date | undefined) => void;
    placeholder?: string;
    value: Date | undefined;
    weekStartsOn?: CalendarWeekStart;
}

interface DateRangePickerProperties {
    align?: 'center' | 'end' | 'start';
    'aria-label'?: string;
    calendarStart?: Date;
    className?: string;
    disabled?: boolean;
    id?: string;
    maxDate?: Date;
    minDate?: Date;
    onChange: (range: DateRange | undefined) => void;
    placeholder?: string;
    span?: DateSpan;
    value: DateRange | undefined;
    weekStartsOn?: CalendarWeekStart;
}

const WIDE_SCREEN = '(width >= 768px)';
const DAYS_IN_WEEK = 7;
const DAYS_IN_LONG_RANGE = 30;

const QUICK_RANGES: readonly QuickRange[] = [
    QuickRange.Last7Days,
    QuickRange.Last30Days,
    QuickRange.ThisMonth,
    QuickRange.LastMonth,
    QuickRange.ThisYear,
];

export function DatePicker({
    maxDate,
    minDate,
    onChange,
    placeholder,
    value,
    ...properties
}: DatePickerProperties) {
    const isClient = useIsClient();
    const isHeldBack = value !== undefined && !isClient;
    const [unread, setUnread] = React.useState<null | string>(null);
    const min = minDate && localIsoDate(minDate);
    const max = maxDate && localIsoDate(maxDate);
    return (
        <IsoDatePicker
            {...properties}
            max={max}
            min={min}
            onBlur={() => setUnread(null)}
            onChange={(text) => {
                const date = parseLocalDate(text);
                const isAllowed =
                    text === '' ||
                    (date !== undefined &&
                        (min === undefined || text >= min) &&
                        (max === undefined || text <= max));
                setUnread(isAllowed ? null : text);
                if (isAllowed) onChange(date);
            }}
            placeholder={isHeldBack ? '' : placeholder}
            value={
                unread ?? (value && isClient ? localIsoDate(value) : undefined)
            }
        />
    );
}

export function DateRangePicker({
    align = 'start',
    'aria-label': ariaLabel,
    className,
    disabled,
    id,
    onChange,
    placeholder,
    value,
    ...calendar
}: DateRangePickerProperties) {
    const { format, t } = useText('common');
    const isClient = useIsClient();
    const isWide = useDoesMediaMatch(WIDE_SCREEN);
    const [isOpen, setIsOpen] = React.useState(false);
    const pickCalendar = (
        <RangeCalendar
            {...calendar}
            isWide={isWide}
            onChange={onChange}
            onQuickChoice={(range) => {
                onChange(range);
                setIsOpen(false);
            }}
            value={value}
        />
    );
    return (
        <Popover onOpenChange={setIsOpen} open={isOpen && isWide}>
            <PopoverTrigger asChild>
                <Button
                    aria-label={ariaLabel}
                    className={cn(
                        'h-10 justify-between gap-2 px-3 text-left font-normal text-ink has-[>svg]:px-3 md:h-9',
                        FIELD_SURFACE_CLASS,
                        className,
                    )}
                    disabled={disabled}
                    id={id}
                    type="button"
                    variant={null}
                >
                    <span className="min-w-0 truncate">
                        {value?.from
                            ? isClient &&
                              formatRange(format, value.from, value.to)
                            : (placeholder ?? t('datePicker.pickRange'))}
                    </span>
                    <CalendarIcon className="size-4 text-muted-foreground" />
                </Button>
            </PopoverTrigger>
            <PopoverContent align={align} className={CALENDAR_POPOVER_CLASS}>
                {pickCalendar}
            </PopoverContent>
            <Sheet onOpenChange={setIsOpen} open={isOpen && !isWide}>
                <SheetContent
                    aria-describedby={undefined}
                    className="max-h-[calc(100dvh-4rem)] gap-0 overflow-y-auto rounded-t-xl"
                    side={SheetSide.Bottom}
                >
                    <SheetTitle className="px-4 pt-4 text-base">
                        {ariaLabel ?? t('datePicker.pickRange')}
                    </SheetTitle>
                    {pickCalendar}
                </SheetContent>
            </Sheet>
        </Popover>
    );
}

function firstMonth({
    calendarStart,
    isPast,
    isWide,
    lastDay,
    today,
    value,
}: {
    readonly calendarStart: Date | undefined;
    readonly isPast: boolean;
    readonly isWide: boolean;
    readonly lastDay: Date | undefined;
    readonly today: Date;
    readonly value: DateRange | undefined;
}): Date {
    if (!isPast) return value?.from ?? calendarStart ?? today;
    const wanted = value?.to ?? value?.from ?? calendarStart ?? today;
    const shown = earliestOf([wanted, lastDay ?? wanted]);
    return isWide ? subMonths(startOfMonth(shown), 1) : shown;
}

function formatRange(
    format: LocaleFormat,
    from: Date,
    to: Date | undefined,
): string {
    return to ? format.dateRange(from, to) : format.date(from);
}

function quickRange(
    quick: QuickRange,
    today: Date,
    { max, min }: { readonly max?: Date; readonly min?: Date },
): null | { from: Date; to: Date } {
    const { from, to } = wholeQuickRange(quick, today);
    const start = min === undefined ? from : latestOf([from, min]);
    const end = max === undefined ? to : earliestOf([to, max]);
    return start > end ? null : { from: start, to: end };
}

function RangeCalendar({
    calendarStart,
    isWide,
    maxDate,
    minDate,
    onChange,
    onQuickChoice,
    span = DateSpan.Any,
    value,
    weekStartsOn,
}: Pick<
    DateRangePickerProperties,
    | 'calendarStart'
    | 'maxDate'
    | 'minDate'
    | 'onChange'
    | 'span'
    | 'value'
    | 'weekStartsOn'
> & {
    readonly isWide: boolean;
    readonly onQuickChoice: (range: DateRange) => void;
}) {
    const { t } = useText('common');
    const [today] = React.useState(() => startOfDay(new Date()));
    const isPast = span === DateSpan.Past;
    const lastDay = isPast ? earliestOf([today, maxDate ?? today]) : maxDate;
    return (
        <div className="flex flex-col md:flex-row">
            {isPast && (
                <div
                    aria-label={t('datePicker.quickChoices')}
                    className="flex flex-wrap gap-1.5 border-b p-3 md:w-40 md:flex-col md:flex-nowrap md:gap-1 md:border-r md:border-b-0"
                    role="group"
                >
                    {QUICK_RANGES.map((quick) => {
                        const range = quickRange(quick, today, {
                            max: lastDay,
                            min: minDate,
                        });
                        return (
                            <Button
                                className="h-10 border border-line-strong px-2.5 font-normal md:h-8 md:justify-start md:border-transparent md:px-3"
                                disabled={range === null}
                                key={quick}
                                onClick={() => {
                                    if (range !== null) onQuickChoice(range);
                                }}
                                size="sm"
                                type="button"
                                variant="ghost"
                            >
                                {t(`datePicker.${quick}`)}
                            </Button>
                        );
                    })}
                </div>
            )}
            <Calendar
                captionLayout={
                    calendarStart === undefined ? 'label' : 'dropdown'
                }
                classNames={{ root: 'w-full md:w-fit' }}
                defaultMonth={firstMonth({
                    calendarStart,
                    isPast,
                    isWide,
                    lastDay,
                    today,
                    value,
                })}
                disabled={[
                    ...(minDate === undefined ? [] : [{ before: minDate }]),
                    ...(lastDay === undefined ? [] : [{ after: lastDay }]),
                ]}
                endMonth={
                    isPast || calendarStart !== undefined ? lastDay : undefined
                }
                key={String(isWide)}
                mode="range"
                numberOfMonths={isWide ? 2 : 1}
                onSelect={onChange}
                selected={value}
                startMonth={calendarStart === undefined ? undefined : minDate}
                weekStartsOn={weekStartsOn}
            />
        </div>
    );
}

function wholeQuickRange(
    quick: QuickRange,
    today: Date,
): { from: Date; to: Date } {
    switch (quick) {
        case QuickRange.Last7Days: {
            return { from: subDays(today, DAYS_IN_WEEK - 1), to: today };
        }
        case QuickRange.Last30Days: {
            return { from: subDays(today, DAYS_IN_LONG_RANGE - 1), to: today };
        }
        case QuickRange.LastMonth: {
            const month = startOfMonth(subMonths(today, 1));
            return { from: month, to: startOfDay(endOfMonth(month)) };
        }
        case QuickRange.ThisMonth: {
            return { from: startOfMonth(today), to: today };
        }
        case QuickRange.ThisYear: {
            return { from: startOfYear(today), to: today };
        }
    }
}
