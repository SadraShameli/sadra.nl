'use client';

import { addMonths, isBefore, parseISO, startOfDay } from 'date-fns';
import {
    ChevronLeft,
    ChevronRight,
    Circle,
    type LucideIcon,
    X,
} from 'lucide-react';
import { type ComponentProps, useCallback, useMemo, useState } from 'react';
import { labelDayButton, type Modifiers } from 'react-day-picker';
import { nl } from 'react-day-picker/locale/nl';

import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    Calendar,
    CalendarDayButton,
    type CalendarWeekStart,
} from '~/components/ui/calendar';
import { SkeletonText } from '~/components/ui/skeleton';
import { Locale } from '~/lib/i18n/Locale';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { GOAL_STATUS } from '~/lib/lifting/types';
import { cn } from '~/lib/utilities';

import { type GoalRow } from './goalText';

const PENDING_MONTH = new Date(2026, 11, 15);
const PENDING_TODAY = new Date(0);

enum GoalCalendarMarker {
    Achieved = 'achieved',
    TargetOverdue = 'targetOverdue',
    TargetUpcoming = 'targetUpcoming',
}

const GOAL_CALENDAR_MARKERS: readonly {
    readonly className?: string;
    readonly icon: LucideIcon;
    readonly marker: GoalCalendarMarker;
}[] = [
    {
        className: 'fill-current',
        icon: Circle,
        marker: GoalCalendarMarker.Achieved,
    },
    { icon: Circle, marker: GoalCalendarMarker.TargetUpcoming },
    { icon: X, marker: GoalCalendarMarker.TargetOverdue },
];

const CALENDAR_CLASS = 'w-full p-0';

const CALENDAR_CLASS_NAMES: ComponentProps<typeof Calendar>['classNames'] = {
    day: 'relative h-12 flex-1 p-0 text-center select-none *:data-[day]:h-full',
    today: 'rounded-md bg-accent text-accent-foreground',
};

export function GoalCalendar({
    goals,
    today,
    weekStartsOn,
}: {
    readonly goals: readonly GoalRow[];
    readonly today: Date | undefined;
    readonly weekStartsOn: CalendarWeekStart;
}) {
    const { format, t } = useText('lifting');
    const [month, setMonth] = useState<Date>();
    const markers = useMemo(
        () => today && calendarMarkers(goals, today),
        [goals, today],
    );
    const labelDay = useCallback<typeof labelDayButton>(
        (...parameters) => markedDayLabel({ format, t }, ...parameters),
        [format, t],
    );
    const shownMonth = month ?? today;
    const formatters = {
        formatWeekdayName: (day: Date) => format.weekday(day.getDay()),
    };
    const showMonth = (step: number) => {
        if (shownMonth !== undefined) setMonth(addMonths(shownMonth, step));
    };
    return (
        <ToolPanel
            actions={
                <>
                    <MonthArrow
                        icon={ChevronLeft}
                        label={t('goals.previousMonth')}
                        onClick={() => showMonth(-1)}
                    />
                    <MonthArrow
                        icon={ChevronRight}
                        label={t('goals.nextMonth')}
                        onClick={() => showMonth(1)}
                    />
                </>
            }
            description={t('goals.targetCalendar')}
            title={
                shownMonth === undefined ? (
                    <SkeletonText className="w-28" />
                ) : (
                    format.monthTitle(shownMonth)
                )
            }
        >
            {today === undefined ? (
                <Calendar
                    className={CALENDAR_CLASS}
                    classNames={CALENDAR_CLASS_NAMES}
                    components={{
                        DayButton: PendingCalendarDay,
                        MonthCaption: NoCaption,
                    }}
                    formatters={formatters}
                    hideNavigation
                    mode="single"
                    month={PENDING_MONTH}
                    today={PENDING_TODAY}
                    weekStartsOn={weekStartsOn}
                />
            ) : (
                <Calendar
                    className={CALENDAR_CLASS}
                    classNames={CALENDAR_CLASS_NAMES}
                    components={{
                        DayButton: GoalCalendarDayButton,
                        MonthCaption: NoCaption,
                    }}
                    formatters={formatters}
                    hideNavigation
                    labels={{ labelDayButton: labelDay }}
                    mode="single"
                    modifiers={markers}
                    month={shownMonth}
                    onMonthChange={setMonth}
                    selected={undefined}
                    weekStartsOn={weekStartsOn}
                />
            )}
            <CalendarLegend />
        </ToolPanel>
    );
}

function CalendarLegend() {
    const { t } = useText('lifting');
    return (
        <div className="flex flex-wrap items-center gap-4 type-micro text-muted-foreground">
            {GOAL_CALENDAR_MARKERS.map(({ className, icon: Icon, marker }) => (
                <span className="inline-flex items-center gap-1.5" key={marker}>
                    <Icon
                        aria-hidden
                        className={cn('size-2.5 text-ink', className)}
                        strokeWidth={3}
                    />
                    {t(`goals.markers.${marker}`)}
                </span>
            ))}
        </div>
    );
}

function calendarMarkers(
    goals: readonly GoalRow[],
    now: Date,
): Record<GoalCalendarMarker, Date[]> {
    const today = startOfDay(now);
    const markers: Record<GoalCalendarMarker, Date[]> = {
        [GoalCalendarMarker.Achieved]: [],
        [GoalCalendarMarker.TargetOverdue]: [],
        [GoalCalendarMarker.TargetUpcoming]: [],
    };
    for (const goal of goals) {
        if (goal.achievedAt) {
            markers[GoalCalendarMarker.Achieved].push(
                startOfDay(new Date(goal.achievedAt)),
            );
        }
        if (!goal.targetDate || goal.status !== GOAL_STATUS.ACTIVE) continue;
        const date = parseISO(goal.targetDate);
        markers[
            isBefore(date, today)
                ? GoalCalendarMarker.TargetOverdue
                : GoalCalendarMarker.TargetUpcoming
        ].push(date);
    }
    return markers;
}

function dayLabelIn(locale: Locale): typeof labelDayButton {
    const dutchLabel = nl.labels?.labelDayButton;
    return typeof dutchLabel === 'function' && locale === Locale.Dutch
        ? dutchLabel
        : labelDayButton;
}

function GoalCalendarDayButton({
    children,
    modifiers,
    ...properties
}: ComponentProps<typeof CalendarDayButton>) {
    const markers = markersOn(modifiers);
    return (
        <CalendarDayButton modifiers={modifiers} {...properties}>
            {children}
            {markers.length > 0 && (
                <span className="flex items-center gap-1 opacity-100!">
                    {markers.map(({ className, icon: Icon, marker }) => (
                        <Icon
                            aria-hidden
                            className={cn('size-2.5 text-ink', className)}
                            key={marker}
                            strokeWidth={3}
                        />
                    ))}
                </span>
            )}
        </CalendarDayButton>
    );
}

function markedDayLabel(
    { format, t }: TextContext<'lifting'>,
    ...parameters: Parameters<typeof labelDayButton>
): string {
    const [, modifiers] = parameters;
    return [
        dayLabelIn(format.locale)(...parameters),
        ...markersOn(modifiers).map(({ marker }) =>
            t(`goals.markers.${marker}`),
        ),
    ].join(', ');
}

function markersOn(modifiers: Modifiers): typeof GOAL_CALENDAR_MARKERS {
    return GOAL_CALENDAR_MARKERS.filter(
        ({ marker }) => modifiers[marker] === true,
    );
}

function MonthArrow({
    icon: Icon,
    label,
    onClick,
}: {
    readonly icon: LucideIcon;
    readonly label: string;
    readonly onClick: () => void;
}) {
    return (
        <Button
            aria-label={label}
            className="size-10 md:size-9"
            onClick={onClick}
            size="icon"
            type="button"
            variant="outline"
        >
            <Icon />
        </Button>
    );
}

function NoCaption() {
    return <></>;
}

function PendingCalendarDay({
    'aria-label': _dateLabel,
    children: _date,
    ...properties
}: ComponentProps<typeof CalendarDayButton>) {
    return (
        <CalendarDayButton {...properties}>
            <SkeletonText className="w-4" />
        </CalendarDayButton>
    );
}
