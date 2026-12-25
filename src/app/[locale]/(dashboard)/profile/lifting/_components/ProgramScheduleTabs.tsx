import { useTranslations } from 'next-intl';

import type { ProgramSchedule } from '~/lib/lifting/types';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { programWeekName } from '~/lib/lifting/programs/BuiltInProgramText';

import { PendingProgramDayCard, ProgramDayCard } from './ProgramDayCard';

const PENDING_WEEKS = [1, 2, 3, 4];
const PENDING_DAYS = [1, 2, 3];
const DAY_GRID_CLASS = 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3';

export function PendingScheduleTabs() {
    const t = useTranslations('lifting');
    return (
        <Tabs className="flex flex-col gap-4" defaultValue="week-1">
            <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
                <TabsList className="w-max">
                    {PENDING_WEEKS.map((week) => (
                        <TabsTrigger key={week} value={`week-${String(week)}`}>
                            {t('programs.week', { week })}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </div>
            <div className={DAY_GRID_CLASS}>
                {PENDING_DAYS.map((day) => (
                    <PendingProgramDayCard dayNumber={day} key={day} />
                ))}
            </div>
        </Tabs>
    );
}

export function ProgramScheduleTabs({
    schedule,
}: {
    readonly schedule: ProgramSchedule;
}) {
    const t = useTranslations('lifting');
    return (
        <Tabs className="flex flex-col gap-4" defaultValue="week-1">
            <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
                <TabsList className="w-max">
                    {schedule.weeks.map((week, index) => (
                        <TabsTrigger
                            key={index}
                            value={`week-${String(index + 1)}`}
                        >
                            {programWeekName(t, week.name, index + 1)}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </div>
            {schedule.weeks.map((week, weekIndex) => (
                <TabsContent
                    key={weekIndex}
                    value={`week-${String(weekIndex + 1)}`}
                >
                    <div className={DAY_GRID_CLASS}>
                        {week.days.map((day, index) => (
                            <ProgramDayCard
                                day={day}
                                dayNumber={index + 1}
                                key={`${String(index)}-${day.name}`}
                            />
                        ))}
                    </div>
                </TabsContent>
            ))}
        </Tabs>
    );
}
