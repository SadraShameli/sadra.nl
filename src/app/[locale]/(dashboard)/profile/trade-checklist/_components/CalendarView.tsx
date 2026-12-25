'use client';

import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';

import type { LightAssessment } from '~/lib/trading/analytics';

import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import { CalendarHeatmap } from './calendar/CalendarHeatmap';
import { DayOfWeekChart } from './calendar/DayOfWeekChart';
import { StreaksPanel } from './calendar/StreaksPanel';

interface CalendarViewProperties {
    assessments: LightAssessment[];
    month: string;
}

export function CalendarView({ assessments, month }: CalendarViewProperties) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();

    return (
        <div
            className={cn(
                'app-trade-checklist__calendar-view',
                'flex flex-col gap-6',
            )}
        >
            <StreaksPanel assessments={assessments} />

            <ToolPanel
                actions={
                    <div className="flex items-center gap-1">
                        <MonthArrow
                            delta={-1}
                            icon={ChevronLeft}
                            month={month}
                        />
                        <MonthArrow
                            delta={1}
                            icon={ChevronRight}
                            month={month}
                        />
                    </div>
                }
                title={
                    isPending ? (
                        <SkeletonText className="w-28" />
                    ) : (
                        format.monthTitle(month)
                    )
                }
            >
                <CalendarHeatmap assessments={assessments} month={month} />
            </ToolPanel>

            <ToolPanel title={t('calendar.dayOfWeekTitle')}>
                <DayOfWeekChart assessments={assessments} />
            </ToolPanel>
        </div>
    );
}

export function PendingCalendar() {
    return (
        <PendingPage>
            <CalendarView assessments={[]} month="" />
        </PendingPage>
    );
}

function MonthArrow({
    delta,
    icon: Icon,
    month,
}: {
    readonly delta: number;
    readonly icon: LucideIcon;
    readonly month: string;
}) {
    const isPending = useIsPagePending();
    return isPending ? (
        <Button size="icon" type="button" variant="ghost">
            <Icon className="size-4" />
        </Button>
    ) : (
        <Button asChild size="icon" variant="ghost">
            <Link href={`?month=${shiftMonth(month, delta)}`}>
                <Icon className="size-4" />
            </Link>
        </Button>
    );
}

function shiftMonth(month: string, delta: number): string {
    const [yString, mString] = month.split('-', 2);
    const y = Number(yString);
    const m = Number(mString);
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}
