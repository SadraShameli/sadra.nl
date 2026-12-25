'use client';

import { Check } from 'lucide-react';

import { UnbrokenFacts } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/UnbrokenFacts';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { RowActionsMenu } from '~/components/RowActionsMenu';
import { SampledText } from '~/components/SampledText';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import { Progress } from '~/components/ui/progress';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { programName } from '~/lib/lifting/programs/BuiltInProgramText';
import { dayTitle } from '~/lib/lifting/programs/programLifts';
import { programProgress } from '~/lib/lifting/programs/programPosition';
import { readSchedule } from '~/lib/lifting/programs/programWeeks';
import { type UnitWeight } from '~/lib/lifting/types';
import { routes } from '~/lib/site/routes';

import { enrollmentFacts } from './enrollmentFacts';
import { LiftList, type LiftListContext } from './LiftList';
import { enrollmentActions } from './programRowActions';
import {
    type Enrollment,
    type Program,
    useProgramActions,
} from './useEnrollment';

export function ActiveProgram({
    enrollment,
    names,
    program,
    unitWeight,
}: {
    readonly enrollment: Enrollment;
    readonly names: LiftListContext['names'];
    readonly program: Program;
    readonly unitWeight: UnitWeight;
}) {
    const isPending = useIsPagePending();
    const text = useText('lifting');
    const { t } = text;
    const common = useText('common');
    const actions = useProgramActions();
    const schedule = readSchedule(program.schedule);
    const name = programName(common.t, program.name);
    const { currentDay, currentWeek } = enrollment;
    const upcoming = schedule?.weeks[currentWeek - 1]?.days[currentDay - 1];
    const position = (
        <UnbrokenFacts
            facts={enrollmentFacts(text, enrollment, program.lengthWeeks)}
        />
    );
    return (
        <li className="grid gap-6 py-5 first:pt-0 last:pb-0 md:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 flex-col gap-1">
                        <PanelSubheading className="text-base wrap-anywhere">
                            {isPending ? (
                                <SampledText>{name}</SampledText>
                            ) : (
                                <Link
                                    className="hover:underline"
                                    href={routes.lifting.program(program.slug)}
                                >
                                    {name}
                                </Link>
                            )}
                        </PanelSubheading>
                        <p className="m-0 text-sm text-balance text-ink-muted tabular-nums">
                            {isPending ? (
                                <SampledText>{position}</SampledText>
                            ) : (
                                position
                            )}
                        </p>
                    </div>
                    <div className="-mt-1 -mr-2 shrink-0">
                        <RowActionsMenu
                            actions={enrollmentActions(
                                t,
                                actions,
                                enrollment,
                                name,
                            )}
                            isPending={actions.unenroll.isPending}
                            label={name}
                        />
                    </div>
                </div>
                {schedule === null ? (
                    <StatusRow
                        title={t('programs.scheduleUnreadable')}
                        tone={StatusTone.Warn}
                    />
                ) : (
                    <>
                        <ProgramProgressBar
                            position={{ day: currentDay, week: currentWeek }}
                            schedule={schedule}
                        />
                        <Button
                            className="w-fit"
                            disabled={actions.advance.isPending}
                            onClick={() =>
                                actions.advance.mutate({ id: enrollment.id })
                            }
                            size="sm"
                            type="button"
                            variant="outline"
                        >
                            <Check />
                            {t('programs.markDayDone')}
                        </Button>
                    </>
                )}
            </div>
            {upcoming !== undefined && (
                <div className="flex min-w-0 flex-col gap-3 border-line max-md:border-t max-md:pt-4 md:border-l md:pl-6">
                    <div className="flex flex-col gap-1">
                        <p className="m-0 text-sm text-ink-muted">
                            {t('programs.nextWorkout')}
                        </p>
                        <PanelSubheading>
                            {isPending ? (
                                <SampledText>
                                    {dayTitle(t, upcoming, currentDay)}
                                </SampledText>
                            ) : (
                                dayTitle(t, upcoming, currentDay)
                            )}
                        </PanelSubheading>
                    </div>
                    <LiftList
                        blocks={upcoming.blocks}
                        context={{
                            names,
                            oneRepMaxes: enrollment.oneRepMaxes,
                            unitWeight,
                        }}
                        isSampled={isPending}
                    />
                </div>
            )}
        </li>
    );
}

function ProgramProgressBar({
    position,
    schedule,
}: {
    readonly position: Parameters<typeof programProgress>[1];
    readonly schedule: Parameters<typeof programProgress>[0];
}) {
    const isPending = useIsPagePending();
    const { t } = useText('lifting');
    const { completedDays, percent, totalDays } = programProgress(
        schedule,
        position,
    );
    const detail = t('programs.progressDetail', {
        completed: completedDays,
        percent: Math.round(percent),
        total: totalDays,
    });
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4 text-sm text-ink-muted tabular-nums">
                <span>{t('programs.progress')}</span>
                <span>
                    {isPending ? <SampledText>{detail}</SampledText> : detail}
                </span>
            </div>
            <Progress
                aria-label={t('programs.progress')}
                value={isPending ? 0 : percent}
            />
        </div>
    );
}
