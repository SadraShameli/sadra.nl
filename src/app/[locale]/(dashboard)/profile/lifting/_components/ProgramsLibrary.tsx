'use client';

import { useQuery } from '@tanstack/react-query';
import { LibraryBig } from 'lucide-react';

import { PENDING_ENROLLMENT } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { LoadNotice } from '~/components/LoadedContent';
import { RowActionsMenu } from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { EmptyState } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { type ExerciseNames } from '~/lib/lifting/exerciseNames';
import {
    programDescription,
    programName,
} from '~/lib/lifting/programs/BuiltInProgramText';
import { USER_PROGRAM_STATUS } from '~/lib/lifting/types';
import { useTRPC } from '~/trpc/react';

import { ActiveProgram } from './programs/ActiveProgram';
import { enrollmentFacts } from './programs/enrollmentFacts';
import { programFacts } from './programs/programFacts';
import { PROGRAM_LIST_CLASS, ProgramRow } from './programs/ProgramRow';
import {
    enrollmentActions,
    ownProgramActions,
} from './programs/programRowActions';
import {
    type Enrollment,
    enrollmentIn,
    type Program,
    useProgramActions,
} from './programs/useEnrollment';

export function ProgramsLibrary({
    exerciseNames,
    officialPrograms,
}: {
    readonly exerciseNames: ExerciseNames;
    readonly officialPrograms: readonly Program[];
}) {
    const { t } = useText('lifting');
    const api = useTRPC();
    const mine = useQuery(api.lifting.program.listMine.queryOptions());
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight ?? 'kg';

    const enrollments = mine.data?.enrollments ?? [];
    const owned = mine.data?.owned ?? [];
    const programs = new Map(
        [...officialPrograms, ...owned].map((program) => [program.id, program]),
    );
    const ownedIds = new Set(owned.map(({ id }) => id));
    const [sample] = officialPrograms;
    const active = mine.isPending
        ? sample === undefined
            ? []
            : [{ enrollment: PENDING_ENROLLMENT, program: sample }]
        : enrollments
              .filter(({ status }) => status === USER_PROGRAM_STATUS.ACTIVE)
              .flatMap((enrollment) => programOf(programs, enrollment));
    const earlier = enrollments
        .filter(
            ({ programId, status }) =>
                status !== USER_PROGRAM_STATUS.ACTIVE &&
                !ownedIds.has(programId),
        )
        .flatMap((enrollment) => programOf(programs, enrollment));

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={t('nouns.programs')} query={mine} />
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <ToolPanel title={t('programs.browse')}>
                {officialPrograms.length === 0 ? (
                    <EmptyState
                        description={t('programs.emptyDescription')}
                        icon={LibraryBig}
                        title={t('programs.emptyTitle')}
                    />
                ) : (
                    <ul className={PROGRAM_LIST_CLASS}>
                        {officialPrograms.map((program) => (
                            <OfficialProgram
                                isEnrolled={
                                    enrollmentIn(enrollments, program.id)
                                        ?.status === USER_PROGRAM_STATUS.ACTIVE
                                }
                                key={program.id}
                                program={program}
                            />
                        ))}
                    </ul>
                )}
            </ToolPanel>
            {active.length > 0 && (
                <ToolPanel title={t('programs.active')}>
                    <ul className={PROGRAM_LIST_CLASS}>
                        {active.map(({ enrollment, program }) => (
                            <ActiveProgram
                                enrollment={enrollment}
                                key={enrollment.id}
                                names={exerciseNames}
                                program={program}
                                unitWeight={unitWeight}
                            />
                        ))}
                    </ul>
                </ToolPanel>
            )}
            {owned.length + earlier.length > 0 && (
                <ToolPanel title={t('programs.yours')}>
                    <ul className={PROGRAM_LIST_CLASS}>
                        {owned.map((program) => (
                            <OwnProgram
                                enrollment={enrollmentIn(
                                    enrollments,
                                    program.id,
                                )}
                                isOwned
                                key={program.id}
                                program={program}
                            />
                        ))}
                        {earlier.map(({ enrollment, program }) => (
                            <OwnProgram
                                enrollment={enrollment}
                                isOwned={false}
                                key={enrollment.id}
                                program={program}
                            />
                        ))}
                    </ul>
                </ToolPanel>
            )}
        </div>
    );
}

function OfficialProgram({
    isEnrolled,
    program,
}: {
    readonly isEnrolled: boolean;
    readonly program: Program;
}) {
    const { t } = useText('lifting');
    const common = useText('common');
    return (
        <ProgramRow
            badge={
                isEnrolled && (
                    <StatusBadge tone={StatusBadgeTone.Attention}>
                        {t('programs.enrolled')}
                    </StatusBadge>
                )
            }
            description={programDescription(t, program)}
            facts={programFacts(t, program)}
            name={programName(common.t, program.name)}
            slug={program.slug}
        />
    );
}

function OwnProgram({
    enrollment,
    isOwned,
    program,
}: {
    readonly enrollment: Enrollment | undefined;
    readonly isOwned: boolean;
    readonly program: Program;
}) {
    const text = useText('lifting');
    const { t } = text;
    const common = useText('common');
    const actions = useProgramActions();
    const name = programName(common.t, program.name);
    const isActive = enrollment?.status === USER_PROGRAM_STATUS.ACTIVE;
    return (
        <ProgramRow
            actions={
                <RowActionsMenu
                    actions={[
                        ...(enrollment === undefined || isActive
                            ? []
                            : enrollmentActions(t, actions, enrollment, name)),
                        ...(isOwned
                            ? ownProgramActions(
                                  t,
                                  actions,
                                  { id: program.id, name, slug: program.slug },
                                  common.t('actions.edit'),
                              )
                            : []),
                    ]}
                    isPending={
                        actions.remove.isPending || actions.unenroll.isPending
                    }
                    label={name}
                />
            }
            badge={
                enrollment !== undefined && (
                    <StatusBadge
                        tone={
                            isActive
                                ? StatusBadgeTone.Attention
                                : StatusBadgeTone.Neutral
                        }
                    >
                        {t(
                            isActive
                                ? 'programs.enrolled'
                                : `labels.programStatuses.${enrollment.status}`,
                        )}
                    </StatusBadge>
                )
            }
            description={programDescription(t, program)}
            facts={programFacts(t, program)}
            name={name}
            note={
                enrollment === undefined || isActive
                    ? undefined
                    : enrollmentFacts(text, enrollment, program.lengthWeeks)
            }
            slug={program.slug}
        />
    );
}

function programOf(
    programs: ReadonlyMap<string, Program>,
    enrollment: Enrollment,
): readonly { readonly enrollment: Enrollment; readonly program: Program }[] {
    const program = programs.get(enrollment.programId);
    return program === undefined ? [] : [{ enrollment, program }];
}
