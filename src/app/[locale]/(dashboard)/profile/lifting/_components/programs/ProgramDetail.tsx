'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, Pencil, Play, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { type Control, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { UnbrokenFacts } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/UnbrokenFacts';
import { WeightField } from '~/app/[locale]/(dashboard)/profile/lifting/_components/WeightField';
import { LoadNotice } from '~/components/LoadedContent';
import { PageHeader } from '~/components/PageHeader';
import { useIsPagePending } from '~/components/PendingPage';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { FieldRow } from '~/components/ui/field';
import { Link, useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    exerciseNameOf,
    type ExerciseNames,
} from '~/lib/lifting/exerciseNames';
import { WeightUnit } from '~/lib/lifting/format';
import {
    programDescription,
    programName,
} from '~/lib/lifting/programs/BuiltInProgramText';
import { oneRepMaxSlugsOf } from '~/lib/lifting/programs/programLifts';
import { readSchedule } from '~/lib/lifting/programs/programWeeks';
import {
    type OneRepMaxMap,
    type UnitWeight,
    USER_PROGRAM_STATUS,
} from '~/lib/lifting/types';
import {
    readWeight,
    weightTextSchema,
    writeWeight,
} from '~/lib/lifting/weightText';
import { localIsoDate } from '~/lib/localDate';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { DETAIL_ACTIONS_CLASS } from './detailActionsClass';
import { WEIGHT_STEP } from './LiftList';
import { programFacts } from './programFacts';
import { ProgramSchedule } from './ProgramSchedule';
import {
    type Program,
    useEnrollment,
    useProgramActions,
} from './useEnrollment';

const HEAVIEST_KG = 1500;
const EXAMPLE_KG = 100;

interface MaxesForm {
    oneRepMaxes: Record<string, string>;
}

export function ProgramDetail({
    exerciseNames,
    program,
}: {
    readonly exerciseNames: ExerciseNames;
    readonly program: Program;
}) {
    const isPagePending = useIsPagePending();
    const { format, t } = useText('lifting');
    const common = useText('common');
    const api = useTRPC();
    const { enrollment, mine } = useEnrollment(program.id);
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const { advance, enroll, resume, saveMaxes } = useProgramActions();

    const name = programName(common.t, program.name);
    const schedule = useMemo(
        () => readSchedule(program.schedule),
        [program.schedule],
    );
    const liftSlugs = useMemo(
        () => [
            ...new Set(
                schedule?.weeks.flatMap(({ days }) =>
                    days.flatMap(({ blocks }) => oneRepMaxSlugsOf(blocks)),
                ),
            ),
        ],
        [schedule],
    );
    const hasMaxes = liftSlugs.length > 0;
    const maxSchema = useMemo(
        () => weightTextSchema(HEAVIEST_KG, unitWeight),
        [unitWeight],
    );
    const schema = useMemo(
        () => z.object({ oneRepMaxes: z.record(z.string(), maxSchema) }),
        [maxSchema],
    );
    const form = useForm<MaxesForm>({
        resolver: zodResolver(schema),
        values: {
            oneRepMaxes: Object.fromEntries(
                liftSlugs.map((slug) => [
                    slug,
                    writeWeight(enrollment?.oneRepMaxes[slug], unitWeight),
                ]),
            ),
        },
    });
    const typedMaxes = useWatch({ control: form.control, name: 'oneRepMaxes' });

    const active =
        enrollment?.status === USER_PROGRAM_STATUS.ACTIVE
            ? enrollment
            : undefined;
    const paused =
        enrollment?.status === USER_PROGRAM_STATUS.PAUSED
            ? enrollment
            : undefined;
    const followed = active ?? paused;
    const isBlocked = !isPagePending && mine.data === undefined;
    const isBusy = [advance, enroll, resume, saveMaxes].some(
        ({ isPending }) => isPending,
    );

    const maxesOf = (typed: MaxesForm['oneRepMaxes']): OneRepMaxMap =>
        Object.fromEntries(
            Object.entries(typed).flatMap(([slug, text]) => {
                if (!maxSchema.safeParse(text).success) return [];
                const kg = readWeight(
                    text,
                    unitWeight,
                    enrollment?.oneRepMaxes[slug],
                );
                return kg === null ? [] : [[slug, kg]];
            }),
        );
    const submit = form.handleSubmit(({ oneRepMaxes }) => {
        const known = maxesOf(oneRepMaxes);
        if (active !== undefined) {
            saveMaxes.mutate({ id: active.id, oneRepMaxes: known });
        } else if (paused === undefined) {
            enroll.mutate({
                oneRepMaxes: known,
                programId: program.id,
                startDate: localIsoDate(new Date()),
            });
        } else {
            resume.mutate({
                id: paused.id,
                oneRepMaxes: known,
                status: USER_PROGRAM_STATUS.ACTIVE,
            });
        }
    });

    return (
        <div className="flex flex-col gap-6">
            <PageCrumb name={name} />
            <PageHeader
                actions={
                    <div className={DETAIL_ACTIONS_CLASS}>
                        {program.isOfficial ? (
                            <CopyButton id={program.id} />
                        ) : (
                            <EditButton slug={program.slug} />
                        )}
                        {active === undefined ? (
                            <Button
                                disabled={isBlocked || isBusy}
                                onClick={() => void submit()}
                                type="button"
                            >
                                <Play />
                                {t(
                                    paused === undefined
                                        ? 'programs.enroll'
                                        : 'programs.resume',
                                )}
                            </Button>
                        ) : (
                            <Button
                                disabled={isBusy}
                                onClick={() =>
                                    advance.mutate({ id: active.id })
                                }
                                type="button"
                            >
                                <Check />
                                {t('programs.markDayDone')}
                            </Button>
                        )}
                        {!program.isOfficial && (
                            <DeleteButton program={program} />
                        )}
                    </div>
                }
                backLink={{
                    href: routes.lifting.programs,
                    label: t('pages.programs.title'),
                }}
                className="mb-0"
                lead={programDescription(t, program)}
                meta={
                    <p className="m-0 text-sm text-balance text-ink-muted tabular-nums">
                        <UnbrokenFacts facts={programFacts(t, program)} />
                    </p>
                }
                title={name}
            />
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <LoadNotice noun={t('nouns.programs')} query={mine} />
            {schedule === null ? (
                <StatusRow
                    title={t('programs.scheduleUnreadable')}
                    tone={StatusTone.Warn}
                />
            ) : (
                <ProgramSchedule
                    context={{
                        names: exerciseNames,
                        oneRepMaxes: maxesOf(typedMaxes),
                        unitWeight,
                    }}
                    position={
                        followed === undefined
                            ? null
                            : {
                                  day: followed.currentDay,
                                  week: followed.currentWeek,
                              }
                    }
                    schedule={schedule}
                />
            )}
            {hasMaxes && (
                <ToolPanel
                    description={t('programs.maxes.hint')}
                    info={t('programs.maxes.rounding', {
                        step: format.withUnit(
                            format.number(WEIGHT_STEP[unitWeight]),
                            unitWeight,
                        ),
                    })}
                    title={t('programs.maxes.title', { unit: unitWeight })}
                >
                    <MaxesFields
                        control={form.control}
                        exerciseNames={exerciseNames}
                        slugs={liftSlugs}
                        unitWeight={unitWeight}
                    />
                    {active !== undefined && (
                        <Button
                            className="self-end"
                            disabled={!form.formState.isDirty || isBusy}
                            onClick={() => void submit()}
                            type="button"
                        >
                            {t('shared.save')}
                        </Button>
                    )}
                </ToolPanel>
            )}
        </div>
    );
}

function CopyButton({ id }: { readonly id: string }) {
    const { t } = useText('lifting');
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const copy = useMutation(
        api.lifting.program.cloneToCustom.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async ({ slug }) => {
                toast.success(t('programs.cloned'));
                await queryClient.invalidateQueries(
                    api.lifting.program.listMine.pathFilter(),
                );
                router.push(routes.lifting.programEdit(slug));
            },
        }),
    );
    return (
        <Button
            disabled={copy.isPending}
            onClick={() => copy.mutate({ id })}
            type="button"
            variant="outline"
        >
            <Copy />
            {t('programs.clone')}
        </Button>
    );
}

function DeleteButton({
    program: { id, name },
}: {
    readonly program: Program;
}) {
    const { t } = useText('lifting');
    const common = useText('common');
    const router = useRouter();
    const { remove } = useProgramActions();
    return (
        <ConfirmDialog
            confirmLabel={common.t('actions.delete')}
            description={t('programs.deleteDescription')}
            isPending={remove.isPending}
            onConfirm={() =>
                remove.mutate(
                    { id },
                    { onSuccess: () => router.push(routes.lifting.programs) },
                )
            }
            title={t('programs.deleteTitle', { name })}
        >
            <Button type="button" variant="destructive">
                <Trash2 />
                {common.t('actions.delete')}
            </Button>
        </ConfirmDialog>
    );
}

function EditButton({ slug }: { readonly slug: string }) {
    const { t } = useText('common');
    return (
        <Button asChild variant="outline">
            <Link href={routes.lifting.programEdit(slug)}>
                <Pencil />
                {t('actions.edit')}
            </Link>
        </Button>
    );
}

function MaxesFields({
    control,
    exerciseNames,
    slugs,
    unitWeight,
}: {
    readonly control: Control<MaxesForm>;
    readonly exerciseNames: ExerciseNames;
    readonly slugs: readonly string[];
    readonly unitWeight: UnitWeight;
}) {
    return (
        <FieldRow columns={slugs.length === 3 ? 3 : 4} isPairedOnPhone>
            {slugs.map((slug) => (
                <WeightField
                    control={control}
                    key={slug}
                    label={exerciseNameOf(exerciseNames, slug)}
                    name={`oneRepMaxes.${slug}`}
                    placeholder={String(
                        Math.round(
                            WeightUnit.toDisplay(EXAMPLE_KG, unitWeight),
                        ),
                    )}
                />
            ))}
        </FieldRow>
    );
}
