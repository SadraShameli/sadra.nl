'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    ArrowRight,
    Calendar,
    Check,
    ChevronDown,
    ChevronUp,
    ExternalLink,
    LibraryBig,
    LineChart,
    LogOut,
    Pause,
    Play,
    Search,
    Trophy,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';

import { PENDING_ENROLLMENT } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { FilterToolbar } from '~/components/FilterToolbar';
import { LoadNotice } from '~/components/LoadedContent';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import {
    deleteRowAction,
    linkRowAction,
    type RowAction,
    RowActionKind,
    RowActionsMenu,
    type RowSelectAction,
} from '~/components/RowActionsMenu';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import { ClearFiltersButton } from '~/components/ui/clear-filters-button';
import { EmptyState, NoMatchesState } from '~/components/ui/empty-state';
import { SEARCH_FIELD_CLASS } from '~/components/ui/filter-control';
import { FilterSelect } from '~/components/ui/filter-select';
import { Input } from '~/components/ui/input';
import { Progress } from '~/components/ui/progress';
import { SkeletonText } from '~/components/ui/skeleton';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { Link } from '~/lib/i18n/navigation';
import { type Translator } from '~/lib/i18n/Translator';
import {
    programDayName,
    programDescription,
    programName,
} from '~/lib/lifting/programs/BuiltInProgramText';
import {
    PROGRAM_CATEGORY_VALUES,
    type ProgramBlock,
    type ProgramCategory,
    USER_PROGRAM_STATUS,
} from '~/lib/lifting/types';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type Enrollment =
    RouterOutputs['lifting']['program']['listMine']['enrollments'][number];
type OfficialProgram =
    RouterOutputs['lifting']['program']['listOfficial'][number];
type OwnedProgram =
    RouterOutputs['lifting']['program']['listMine']['owned'][number];
type ProgramReference = OfficialProgram;

const SORT_VALUES = ['name', 'days', 'length'] as const;

const storedWeekSchema = z.object({ days: z.array(z.unknown()) });
const storedScheduleSchema = z.object({ weeks: z.array(storedWeekSchema) });

const DAYS_FILTER_VALUES = ['all', '3', '4', '5', '6'] as const;

export function ProgramsLibrary({
    officialPrograms,
}: {
    readonly officialPrograms: OfficialProgram[];
}) {
    type SortKey = (typeof SORT_VALUES)[number];
    type DaysFilter = (typeof DAYS_FILTER_VALUES)[number];
    const t = useTranslations('lifting');
    const common = useTranslations('common');
    const isPagePending = useIsPagePending();
    const api = useTRPC();
    const official = useQuery(
        api.lifting.program.listOfficial.queryOptions(undefined, {
            initialData: isPagePending ? undefined : officialPrograms,
        }),
    );
    const officialRows = official.data ?? officialPrograms;
    const mine = useQuery(api.lifting.program.listMine.queryOptions());

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [category, setCategory] = useState<'all' | ProgramCategory>('all');
    const [days, setDays] = useState<DaysFilter>('all');
    const [sort, setSort] = useState<SortKey>('name');

    useEffect(() => {
        const id = setTimeout(() => setDebouncedSearch(search), 200);
        return () => clearTimeout(id);
    }, [search]);

    const enrolledProgramIds = useMemo(() => {
        const ids = new Set<string>();
        const enrollments = mine.data?.enrollments ?? [];
        for (const enrollment of enrollments) ids.add(enrollment.programId);
        return ids;
    }, [mine.data?.enrollments]);

    const ownedNames = useMemo(() => {
        const names = new Set<string>();
        const owned = mine.data?.owned ?? [];
        for (const p of owned) names.add(p.name);
        return names;
    }, [mine.data?.owned]);

    const programsById = useMemo(() => {
        const map = new Map<string, ProgramReference>();
        const ownedPrograms = mine.data?.owned ?? [];
        for (const p of officialRows) map.set(p.id, p);
        for (const p of ownedPrograms) map.set(p.id, p);
        return map;
    }, [officialRows, mine.data?.owned]);

    const filtered = useMemo(() => {
        const q = debouncedSearch.trim().toLowerCase();
        const out = officialRows.filter((p) => {
            if (
                (category !== 'all' && p.category !== category) ||
                (days !== 'all' && p.daysPerWeek !== Number(days))
            )
                return false;
            if (q) {
                const hay =
                    `${programName(common, p.name)} ${t(`labels.programCategories.${p.category}`)} ${
                        programDescription(t, p) ?? ''
                    }`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
        out.sort((a, b) => {
            if (sort === 'days') return a.daysPerWeek - b.daysPerWeek;
            return sort === 'length'
                ? a.lengthWeeks - b.lengthWeeks
                : programName(common, a.name).localeCompare(
                      programName(common, b.name),
                  );
        });
        return out;
    }, [officialRows, debouncedSearch, category, common, days, sort, t]);

    const activeEnrollments = (mine.data?.enrollments ?? []).filter(
        (enrollment) => enrollment.status === 'active',
    );
    const otherEnrollments = (mine.data?.enrollments ?? []).filter(
        (enrollment) => enrollment.status !== 'active',
    );

    const isFiltersActive =
        search.length > 0 || category !== 'all' || days !== 'all';

    const isMineUnavailable = mine.isError && mine.data === undefined;
    const totalEnrollments = mine.data?.enrollments.length ?? 0;
    const ownedCount = mine.data?.owned.length ?? 0;
    const officialCount = officialRows.length;

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={t('nouns.programs')} query={mine} />
            <LoadNotice noun={t('nouns.officialPrograms')} query={official} />
            {!isMineUnavailable && (
                <StatStrip
                    isLoading={mine.isPending}
                    items={[
                        {
                            id: 'active',
                            label: t('shared.active'),
                            value: activeEnrollments.length.toString(),
                        },
                        {
                            id: 'enrollments',
                            label: t('programs.enrollments'),
                            value: totalEnrollments.toString(),
                        },
                        {
                            id: 'custom',
                            label: t('shared.custom'),
                            value: ownedCount.toString(),
                        },
                        {
                            id: 'available',
                            label: t('programs.available'),
                            value: officialCount.toString(),
                        },
                    ]}
                />
            )}

            {(mine.isPending || activeEnrollments.length > 0) && (
                <ToolPanel title={t('shared.active')}>
                    <div
                        className="grid grid-cols-1 gap-3 lg:grid-cols-2"
                        inert={mine.isPending}
                    >
                        {mine.isPending && (
                            <ActiveEnrollmentCard
                                enrollment={PENDING_ENROLLMENT}
                                isPending
                                program={undefined}
                            />
                        )}
                        {activeEnrollments.map((enrollment) => (
                            <ActiveEnrollmentCard
                                enrollment={enrollment}
                                key={enrollment.id}
                                program={programsById.get(enrollment.programId)}
                            />
                        ))}
                    </div>
                </ToolPanel>
            )}

            {(otherEnrollments.length > 0 ||
                (mine.data?.owned.length ?? 0) > 0) && (
                <ToolPanel title={t('programs.yourLibrary')}>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {otherEnrollments.map((enrollment) => (
                            <EnrollmentCard
                                enrollment={enrollment}
                                key={enrollment.id}
                                program={programsById.get(enrollment.programId)}
                            />
                        ))}
                        {mine.data?.owned.map((p) => (
                            <OwnedProgramCard key={p.id} program={p} />
                        ))}
                    </div>
                </ToolPanel>
            )}

            <ToolPanel
                contentClassName="gap-4"
                description={
                    <span className="tabular-nums">
                        {t('programs.count', {
                            shown: filtered.length,
                            total: officialCount,
                        })}
                    </span>
                }
                title={t('programs.browse')}
            >
                <FilterToolbar label={t('programs.filters')}>
                    <FilterSelect
                        label={t('programs.category')}
                        onValueChange={(v) =>
                            setCategory(
                                PROGRAM_CATEGORY_VALUES.find((c) => c === v) ??
                                    'all',
                            )
                        }
                        options={PROGRAM_CATEGORY_VALUES.map((c) => ({
                            label: t(`labels.programCategories.${c}`),
                            value: c,
                        }))}
                        placeholder={t('programs.allCategories')}
                        value={category === 'all' ? undefined : category}
                    />
                    <FilterSelect
                        label={t('programs.frequency')}
                        onValueChange={(v) =>
                            setDays(
                                DAYS_FILTER_VALUES.find((d) => d === v) ??
                                    'all',
                            )
                        }
                        options={DAYS_FILTER_VALUES.filter(
                            (d) => d !== 'all',
                        ).map((d) => ({
                            label: t('programs.daysPerWeek', {
                                days: Number(d),
                            }),
                            value: d,
                        }))}
                        placeholder={t('programs.anyFrequency')}
                        value={days === 'all' ? undefined : days}
                    />
                    <ToolbarSelect
                        label={t('programs.sort')}
                        onValueChange={(v) => {
                            const next = SORT_VALUES.find((key) => key === v);
                            if (next) setSort(next);
                        }}
                        options={SORT_VALUES.map((key) => ({
                            label: t(`programs.sorts.${key}`),
                            value: key,
                        }))}
                        value={sort}
                    />
                    <div className="relative w-fit">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-ink-muted" />
                        <Input
                            aria-label={t('programs.search')}
                            className={cn(SEARCH_FIELD_CLASS, 'pl-9')}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t('programs.search')}
                            value={search}
                        />
                    </div>
                    <ClearFiltersButton
                        active={isFiltersActive}
                        onReset={() => {
                            setSearch('');
                            setCategory('all');
                            setDays('all');
                        }}
                    />
                </FilterToolbar>

                {filtered.length === 0 &&
                    (isFiltersActive ? (
                        <NoMatchesState
                            icon={Search}
                            noun={t('programs.noun')}
                        />
                    ) : (
                        <EmptyState
                            description={t('programs.emptyDescription')}
                            icon={LibraryBig}
                            title={t('programs.emptyTitle')}
                        />
                    ))}

                {filtered.length > 0 && (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {filtered.map((p) => (
                            <OfficialProgramCard
                                enrolled={enrolledProgramIds.has(p.id)}
                                inLibrary={ownedNames.has(p.name)}
                                key={p.id}
                                program={p}
                            />
                        ))}
                    </div>
                )}
            </ToolPanel>
        </div>
    );
}

function ActiveEnrollmentCard({
    enrollment,
    isPending = false,
    program,
}: {
    enrollment: Enrollment;
    isPending?: boolean;
    program: ProgramReference | undefined;
}) {
    const t = useTranslations('lifting');
    const common = useTranslations('common');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const [previewOpen, setPreviewOpen] = useState(false);

    const nextDay = useQuery(
        api.lifting.program.nextDay.queryOptions(
            { id: enrollment.id },
            { enabled: !isPending },
        ),
    );

    const invalidate = () =>
        queryClient.invalidateQueries(
            api.lifting.program.listMine.pathFilter(),
        );

    const advance = useMutation(
        api.lifting.program.advance.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('programs.advanced'));
                await Promise.all([
                    invalidate(),
                    queryClient.invalidateQueries(
                        api.lifting.program.nextDay.queryFilter({
                            id: enrollment.id,
                        }),
                    ),
                ]);
            },
        }),
    );

    const updateEnrollment = useMutation(
        api.lifting.program.updateEnrollment.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('programs.paused'));
                await invalidate();
            },
        }),
    );

    const unenroll = useMutation(
        api.lifting.program.unenroll.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('programs.unenrolled'));
                await invalidate();
            },
        }),
    );

    const weeks =
        storedScheduleSchema.safeParse(program?.schedule).data?.weeks ?? null;
    const dayCounts = weeks?.map((week) => week.days.length) ?? [];
    const totalDays = sumOf(dayCounts);
    const completedDays =
        weeks === null
            ? 0
            : sumOf(dayCounts.slice(0, enrollment.currentWeek - 1)) +
              (enrollment.currentDay - 1);
    const pct = totalDays > 0 ? (completedDays / totalDays) * 100 : 0;

    const isCompleted = enrollment.status === USER_PROGRAM_STATUS.COMPLETED;
    const upcomingDay = nextDay.data?.day ?? null;

    return (
        <Card className="py-4">
            <CardContent className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-1">
                        <Badge className="w-fit">{t('shared.active')}</Badge>
                        <PanelSubheading className="text-lg font-semibold">
                            {isPending ? (
                                <SkeletonText className="w-40" />
                            ) : (
                                <ProgramTitle
                                    fallback={programLabel(t, common, program)}
                                    program={program}
                                />
                            )}
                        </PanelSubheading>
                        <p className="text-xs text-muted-foreground tabular-nums">
                            {isPending ? (
                                <SkeletonText className="w-28" />
                            ) : (
                                t('programs.position', {
                                    day: enrollment.currentDay,
                                    week: enrollment.currentWeek,
                                    weeks: String(program?.lengthWeeks ?? '-'),
                                })
                            )}
                        </p>
                    </div>
                    <div className="flex items-center gap-1">
                        <RowActionsMenu
                            actions={[
                                ...openProgramActions(t, program),
                                {
                                    icon: Pause,
                                    isDisabled: updateEnrollment.isPending,
                                    kind: RowActionKind.Select,
                                    label: t('programs.pause'),
                                    onSelect: () =>
                                        updateEnrollment.mutate({
                                            id: enrollment.id,
                                            status: USER_PROGRAM_STATUS.PAUSED,
                                        }),
                                },
                                unenrollAction(t, common, program, () =>
                                    unenroll.mutate({ id: enrollment.id }),
                                ),
                            ]}
                            isPending={unenroll.isPending}
                            label={programLabel(t, common, program)}
                        />
                    </div>
                </div>

                {program !== undefined && weeks === null ? (
                    <StatusRow
                        title={t('programs.scheduleUnreadable')}
                        tone={StatusTone.Warn}
                    />
                ) : (
                    <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                            <span>{t('programs.progress')}</span>
                            <span>
                                {isPending ? (
                                    <SkeletonText className="w-24" />
                                ) : (
                                    t('programs.progressDetail', {
                                        completed: completedDays,
                                        percent: Math.round(pct),
                                        total: totalDays,
                                    })
                                )}
                            </span>
                        </div>
                        <Progress value={pct} />
                    </div>
                )}

                <Button
                    aria-expanded={previewOpen}
                    className="self-start"
                    onClick={() => setPreviewOpen((o) => !o)}
                    size="sm"
                    type="button"
                    variant="ghost"
                >
                    {previewOpen ? (
                        <ChevronUp data-icon="inline-start" />
                    ) : (
                        <ChevronDown data-icon="inline-start" />
                    )}
                    {t(
                        previewOpen
                            ? 'programs.hideUpcoming'
                            : 'programs.previewUpcoming',
                    )}
                </Button>

                {previewOpen && (
                    <div className="rounded-md border border-border/50 bg-muted/20 p-3">
                        {isCompleted ? (
                            <p className="text-xs text-muted-foreground">
                                {t('programs.completedNote')}
                            </p>
                        ) : nextDay.data === undefined ? (
                            nextDay.isError ? (
                                <LoadNotice
                                    noun={t('nouns.upcomingSession')}
                                    query={nextDay}
                                />
                            ) : (
                                <SkeletonText className="w-48" />
                            )
                        ) : upcomingDay === null ? (
                            <p className="text-xs text-muted-foreground">
                                {t('programs.restDayNote')}
                            </p>
                        ) : (
                            <div className="flex flex-col gap-1.5">
                                <p className="text-xs font-medium">
                                    {programDayName(t, upcomingDay.name) ||
                                        t('programs.day', {
                                            day: enrollment.currentDay,
                                        })}
                                    {upcomingDay.isDeload && (
                                        <span className="ml-1.5 text-muted-foreground">
                                            {t('programs.deloadNote')}
                                        </span>
                                    )}
                                </p>
                                <ul className="flex flex-col gap-0.5">
                                    {upcomingDay.blocks.map((b, index) => (
                                        <li
                                            className="text-xs text-muted-foreground"
                                            key={`${b.kind}-${'exerciseSlug' in b ? b.exerciseSlug : index}`}
                                        >
                                            {blockLabel(t, b)}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                <Button
                    className="gap-1.5 self-start"
                    disabled={advance.isPending}
                    onClick={() => advance.mutate({ id: enrollment.id })}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    <Check className="size-3.5" /> {t('programs.markDayDone')}
                </Button>
            </CardContent>
        </Card>
    );
}

function blockLabel(t: Translator<'lifting'>, block: ProgramBlock): string {
    if (block.kind === 'superset') {
        return t('programs.blocks.superset', { count: block.group.length });
    }
    const exercise = block.exerciseSlug.replaceAll('-', ' ');
    switch (block.kind) {
        case 'amrap': {
            return t('programs.blocks.amrap', { exercise });
        }
        case 'emom': {
            return t('programs.blocks.emom', {
                exercise,
                minutes: block.minutes,
            });
        }
        case 'pyramid': {
            return t('programs.blocks.pyramid', {
                exercise,
                sets: block.setSchemes.length,
            });
        }
        case 'straight': {
            const work = {
                exercise,
                reps: String(block.reps),
                sets: block.sets,
            };
            return block.rpe === undefined
                ? t('programs.blocks.straight', work)
                : t('programs.blocks.straightRpe', { ...work, rpe: block.rpe });
        }
        case 'topset_backoff': {
            return t('programs.blocks.topset', {
                exercise,
                reps: block.reps,
                sets: block.backoffSets,
            });
        }
    }
}

function EnrollmentCard({
    enrollment,
    program,
}: {
    enrollment: Enrollment;
    program: ProgramReference | undefined;
}) {
    const t = useTranslations('lifting');
    const common = useTranslations('common');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const invalidate = () =>
        queryClient.invalidateQueries(
            api.lifting.program.listMine.pathFilter(),
        );
    const resume = useMutation(
        api.lifting.program.updateEnrollment.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('programs.resumed'));
                await invalidate();
            },
        }),
    );
    const unenroll = useMutation(
        api.lifting.program.unenroll.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('programs.removed'));
                await invalidate();
            },
        }),
    );

    const status = enrollment.status;
    const total = program?.lengthWeeks ?? 0;
    const pct = total > 0 ? (enrollment.currentWeek / total) * 100 : 0;

    return (
        <Card className="py-4">
            <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                    <Badge>{t(`labels.programStatuses.${status}`)}</Badge>
                    <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground tabular-nums">
                            {t('programs.positionShort', {
                                day: enrollment.currentDay,
                                week: enrollment.currentWeek,
                            })}
                        </span>
                        <RowActionsMenu
                            actions={[
                                ...openProgramActions(t, program),
                                ...(status === USER_PROGRAM_STATUS.PAUSED
                                    ? [
                                          {
                                              icon: Play,
                                              isDisabled: resume.isPending,
                                              kind: RowActionKind.Select,
                                              label: t('programs.resume'),
                                              onSelect: () =>
                                                  resume.mutate({
                                                      id: enrollment.id,
                                                      status: USER_PROGRAM_STATUS.ACTIVE,
                                                  }),
                                          } satisfies RowAction,
                                      ]
                                    : []),
                                unenrollAction(t, common, program, () =>
                                    unenroll.mutate({ id: enrollment.id }),
                                ),
                            ]}
                            isPending={unenroll.isPending}
                            label={programLabel(t, common, program)}
                        />
                    </div>
                </div>
                <PanelSubheading className="font-semibold">
                    <ProgramTitle fallback="-" program={program} />
                </PanelSubheading>
                <Progress className="h-1.5" value={pct} />
            </CardContent>
        </Card>
    );
}

function OfficialProgramCard({
    enrolled,
    inLibrary,
    program,
}: {
    enrolled: boolean;
    inLibrary: boolean;
    program: OfficialProgram;
}) {
    const t = useTranslations('lifting');
    const common = useTranslations('common');
    const description = programDescription(t, program);
    return (
        <Link
            className="group block"
            href={routes.lifting.program(program.slug)}
        >
            <Card className="h-full gap-2 py-4 transition hover:border-line-hover hover:bg-muted">
                <CardContent className="flex h-full flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <LineChart className="size-4 text-muted-foreground" />
                            <PanelSubheading className="text-base font-semibold">
                                {programName(common, program.name)}
                            </PanelSubheading>
                        </div>
                        <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </div>
                    <div className="flex flex-wrap gap-1">
                        <Badge>
                            {t(`labels.programCategories.${program.category}`)}
                        </Badge>
                        <Badge>
                            <Calendar className="mr-1 size-3" />
                            {t('programs.daysPerWeekShort', {
                                days: program.daysPerWeek,
                            })}
                        </Badge>
                        <Badge>
                            {t('programs.weeks', {
                                count: program.lengthWeeks,
                            })}
                        </Badge>
                        {enrolled && (
                            <Badge>
                                <Trophy className="mr-1 size-3" />{' '}
                                {t('programs.enrolled')}
                            </Badge>
                        )}
                        {!enrolled && inLibrary && (
                            <Badge>{t('programs.inLibrary')}</Badge>
                        )}
                    </div>
                    {description && (
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                            {description}
                        </p>
                    )}
                </CardContent>
            </Card>
        </Link>
    );
}

function openProgramActions(
    t: Translator<'lifting'>,
    program: ProgramReference | undefined,
): RowAction[] {
    return program === undefined
        ? []
        : [
              linkRowAction({
                  href: routes.lifting.program(program.slug),
                  icon: ExternalLink,
                  label: t('shared.open'),
              }),
          ];
}

function OwnedProgramCard({ program }: { program: OwnedProgram }) {
    const t = useTranslations('lifting');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const remove = useMutation(
        api.lifting.program.deleteCustom.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('programs.deleted'));
                await queryClient.invalidateQueries(
                    api.lifting.program.listMine.pathFilter(),
                );
            },
        }),
    );
    return (
        <Card className="py-4">
            <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                    <Badge>{t('shared.custom')}</Badge>
                    <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground tabular-nums">
                            {t('programs.shape', {
                                days: program.daysPerWeek,
                                weeks: program.lengthWeeks,
                            })}
                        </span>
                        <RowActionsMenu
                            actions={[
                                ...openProgramActions(t, program),
                                deleteRowAction({
                                    description: t(
                                        'programs.deleteDescription',
                                    ),
                                    onDelete: () =>
                                        remove.mutate({ id: program.id }),
                                    title: t('programs.deleteTitle', {
                                        name: program.name,
                                    }),
                                }),
                            ]}
                            isPending={remove.isPending}
                            label={program.name}
                        />
                    </div>
                </div>
                <PanelSubheading className="font-semibold">
                    <ProgramTitle fallback={program.name} program={program} />
                </PanelSubheading>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                    {program.description ?? t('programs.noDescription')}
                </p>
            </CardContent>
        </Card>
    );
}

function programLabel(
    t: Translator<'lifting'>,
    common: Translator<'common'>,
    program: ProgramReference | undefined,
): string {
    return program === undefined
        ? t('programs.unnamed')
        : programName(common, program.name);
}

function ProgramTitle({
    fallback,
    program,
}: {
    fallback: string;
    program: ProgramReference | undefined;
}) {
    const common = useTranslations('common');
    return program === undefined ? (
        fallback
    ) : (
        <Link
            className="hover:underline"
            href={routes.lifting.program(program.slug)}
        >
            {programName(common, program.name)}
        </Link>
    );
}

function sumOf(counts: readonly number[]): number {
    return counts.reduce((total, count) => total + count, 0);
}

function unenrollAction(
    t: Translator<'lifting'>,
    common: Translator<'common'>,
    program: ProgramReference | undefined,
    onSelect: () => void,
): RowSelectAction {
    return {
        confirm: {
            confirmLabel: t('programs.unenroll'),
            description: t('programs.unenrollDescription'),
            title:
                program === undefined
                    ? t('programs.unenrollUnnamedTitle')
                    : t('programs.unenrollTitle', {
                          name: programName(common, program.name),
                      }),
        },
        icon: LogOut,
        isDestructive: true,
        kind: RowActionKind.Select,
        label: t('programs.unenroll'),
        onSelect,
    };
}
