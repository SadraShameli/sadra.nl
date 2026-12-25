'use client';

import { Check } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { useIsPagePending } from '~/components/PendingPage';
import { TabsStrip } from '~/components/TabsStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { type Translator } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { programWeekName } from '~/lib/lifting/programs/BuiltInProgramText';
import { dayTitle } from '~/lib/lifting/programs/programLifts';
import {
    type ProgramPosition,
    programProgress,
} from '~/lib/lifting/programs/programPosition';
import {
    isEveryWeekTheSame,
    isLightWeek,
} from '~/lib/lifting/programs/programWeeks';
import {
    type ProgramDay,
    type ProgramWeek,
    type ProgramSchedule as Schedule,
} from '~/lib/lifting/types';
import { cn } from '~/lib/utilities';

import { LiftList, type LiftListContext } from './LiftList';

const LIGHT_WEEK_NAME = /deload|licht|light/iu;

enum DayState {
    Done = 'done',
    Next = 'next',
    Open = 'open',
}

export function DayGrid({
    children,
    count,
}: {
    readonly children: ReactNode;
    readonly count: number;
}) {
    return (
        <div className="@container">
            <div
                className={cn(
                    'grid grid-cols-1 items-start gap-6 @2xl:grid-cols-2',
                    count !== 2 && count !== 4 && '@4xl:grid-cols-3',
                )}
            >
                {children}
            </div>
        </div>
    );
}

export function ProgramSchedule({
    context,
    position,
    schedule,
}: {
    readonly context: LiftListContext;
    readonly position: null | ProgramPosition;
    readonly schedule: Schedule;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('lifting');
    const [chosenWeek, setChosenWeek] = useState<null | number>(null);
    const isSame = isEveryWeekTheSame(schedule);
    const shownWeek = chosenWeek ?? position?.week ?? 1;
    const weekDays = (week: ProgramWeek, number: number) => (
        <DayGrid count={week.days.length}>
            {week.days.map((day, index) => (
                <DayCard
                    context={context}
                    day={day}
                    dayNumber={index + 1}
                    isInLightWeek={isLightWeek(week.days)}
                    isSampled={isPending && !isSame}
                    key={index}
                    state={dayStateOf(position, number, index + 1)}
                />
            ))}
        </DayGrid>
    );
    const shown = schedule.weeks[shownWeek - 1];
    return (
        <section className="flex flex-col gap-4">
            {isSame && (
                <p className="m-0 text-sm text-ink-muted">
                    {t('programs.sameEveryWeek')}
                </p>
            )}
            {isSame || schedule.weeks.length === 1 ? (
                shown !== undefined && weekDays(shown, shownWeek)
            ) : (
                <Tabs
                    className="flex min-w-0 flex-col gap-4"
                    onValueChange={(week) => setChosenWeek(Number(week))}
                    value={String(shownWeek)}
                >
                    <TabsStrip activeKey={String(shownWeek)}>
                        <TabsList className="w-max min-w-full justify-start">
                            {schedule.weeks.map((week, index) => (
                                <TabsTrigger
                                    key={index}
                                    value={String(index + 1)}
                                >
                                    {weekLabel(t, week, index + 1)}
                                    <WeekMark
                                        position={position}
                                        week={index + 1}
                                    />
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </TabsStrip>
                    {schedule.weeks.map((week, index) => (
                        <TabsContent key={index} value={String(index + 1)}>
                            {weekDays(week, index + 1)}
                        </TabsContent>
                    ))}
                </Tabs>
            )}
            {position !== null && (
                <p className="m-0 text-sm text-ink-muted tabular-nums">
                    {positionText(t, schedule, position)}
                </p>
            )}
        </section>
    );
}

function DayCard({
    context,
    day,
    dayNumber,
    isInLightWeek,
    isSampled,
    state,
}: {
    readonly context: LiftListContext;
    readonly day: ProgramDay;
    readonly dayNumber: number;
    readonly isInLightWeek: boolean;
    readonly isSampled: boolean;
    readonly state: DayState;
}) {
    const { t } = useText('lifting');
    return (
        <ToolPanel
            actions={
                <>
                    {day.isDeload === true && !isInLightWeek && (
                        <StatusBadge>{t('programs.lightDay')}</StatusBadge>
                    )}
                    {state === DayState.Done && (
                        <StatusBadge tone={StatusBadgeTone.Quiet}>
                            {t('programs.dayDone')}
                        </StatusBadge>
                    )}
                    {state === DayState.Next && (
                        <StatusBadge tone={StatusBadgeTone.Attention}>
                            {t('programs.dayNext')}
                        </StatusBadge>
                    )}
                </>
            }
            title={dayTitle(t, day, dayNumber)}
        >
            <LiftList
                blocks={day.blocks}
                context={context}
                isSampled={isSampled}
            />
        </ToolPanel>
    );
}

function dayStateOf(
    position: null | ProgramPosition,
    week: number,
    day: number,
): DayState {
    if (position === null) return DayState.Open;
    if (week < position.week || (week === position.week && day < position.day))
        return DayState.Done;
    return week === position.week && day === position.day
        ? DayState.Next
        : DayState.Open;
}

function positionText(
    t: Translator<'lifting'>,
    schedule: Schedule,
    position: ProgramPosition,
): string {
    const { completedDays, totalDays } = programProgress(schedule, position);
    return t('programs.positionNow', {
        completed: completedDays,
        day: position.day,
        total: totalDays,
        week: position.week,
    });
}

function weekLabel(
    t: Translator<'lifting'>,
    { days, name }: ProgramWeek,
    week: number,
): string {
    const label = programWeekName(t, name, week);
    return isLightWeek(days) && !LIGHT_WEEK_NAME.test(label)
        ? t('programs.lightNamedWeek', { week: label })
        : label;
}

function WeekMark({
    position,
    week,
}: {
    readonly position: null | ProgramPosition;
    readonly week: number;
}) {
    const { t } = useText('lifting');
    if (position === null || week > position.week) return null;
    return week < position.week ? (
        <Check aria-label={t('programs.weekDone')} className="size-3.5" />
    ) : (
        <span
            aria-label={t('programs.weekNow')}
            className="size-1.5 rounded-full bg-current"
            role="img"
        />
    );
}
