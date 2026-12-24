'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import type { ProgramBlock } from '~/lib/lifting/types';

import { InfoNote } from '~/components/InfoNote';
import { LoadNotice } from '~/components/LoadedContent';
import { useIsPagePending } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { SkeletonText } from '~/components/ui/skeleton';
import { WeightUnit } from '~/lib/lifting/format';
import {
    type EnrollProgramInput,
    enrollProgramInputSchema,
} from '~/lib/lifting/schemas';
import { localIsoDate } from '~/lib/localDate';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type Program = RouterOutputs['lifting']['program']['get'];

const NO_WEEKS: Program['schedule']['weeks'] = [];

interface ProgramEnrollCardProperties {
    program: Program | undefined;
}

export function ProgramEnrollCard({ program }: ProgramEnrollCardProperties) {
    const t = useTranslations('lifting');
    const isPagePending = useIsPagePending();
    const api = useTRPC();
    const formId = useId();
    const queryClient = useQueryClient();
    const mine = useQuery(api.lifting.program.listMine.queryOptions());
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const isEnrolled = Boolean(
        mine.data?.enrollments.some(
            (enrollment) =>
                enrollment.programId === program?.id &&
                enrollment.status === 'active',
        ),
    );
    const isCloned = Boolean(
        mine.data?.owned.some((p) => p.name === program?.name),
    );
    const enroll = useMutation(
        api.lifting.program.enroll.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('programs.enrolledToast'));
                await queryClient.invalidateQueries(
                    api.lifting.program.listMine.pathFilter(),
                );
            },
        }),
    );
    const clone = useMutation(
        api.lifting.program.cloneToCustom.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('programs.cloned'));
                await queryClient.invalidateQueries(
                    api.lifting.program.listMine.pathFilter(),
                );
            },
        }),
    );

    const weeks = program?.schedule.weeks ?? NO_WEEKS;
    const programId = program?.id ?? '';

    const liftSlugs = useMemo(() => {
        const lifts = new Set<string>();
        for (const w of weeks) {
            for (const d of w.days) {
                for (const slug of collectLiftsNeedingOneRm(d.blocks)) {
                    lifts.add(slug);
                }
            }
        }
        return [...lifts].toSorted((a, b) => a.localeCompare(b));
    }, [weeks]);

    const enrollForm = useForm<EnrollProgramInput>({
        defaultValues: {
            oneRepMaxes: Object.fromEntries(liftSlugs.map((k) => [k, 0])),
            programId,
            startDate: '',
        },
        resolver: zodResolver(enrollProgramInputSchema),
    });

    useEffect(() => {
        enrollForm.setValue('startDate', localIsoDate(new Date()));
    }, [enrollForm]);

    const onEnroll = enrollForm.handleSubmit((values) => {
        enroll.mutate(values);
    });

    return (
        <ToolPanel title={t('programs.enroll')}>
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <LoadNotice noun={t('nouns.programs')} query={mine} />
            <form className="flex flex-col gap-4" onSubmit={onEnroll}>
                {liftSlugs.length === 0 ? (
                    <InfoNote>
                        {program === undefined ? (
                            <SkeletonText className="w-64" />
                        ) : (
                            t('programs.noOneRepMax')
                        )}
                    </InfoNote>
                ) : (
                    <div className="grid grid-cols-2 gap-4">
                        {liftSlugs.map((k) => (
                            <Controller
                                control={enrollForm.control}
                                key={k}
                                name={`oneRepMaxes.${k}` as const}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel
                                            className="text-xs text-muted-foreground"
                                            htmlFor={`${formId}-${field.name}`}
                                        >
                                            {t('programs.oneRepMax', {
                                                exercise: k.replaceAll(
                                                    '-',
                                                    ' ',
                                                ),
                                                unit: unitWeight,
                                            })}
                                        </FieldLabel>
                                        <Input
                                            aria-invalid={fieldState.invalid}
                                            id={`${formId}-${field.name}`}
                                            inputMode="decimal"
                                            max={1500}
                                            min={0}
                                            onChange={(event) => {
                                                const raw = event.target.value;
                                                if (raw === '') {
                                                    field.onChange(0);
                                                    return;
                                                }
                                                const parsed = Number(raw);
                                                field.onChange(
                                                    Number.isFinite(parsed)
                                                        ? WeightUnit.fromDisplay(
                                                              parsed,
                                                              unitWeight,
                                                          )
                                                        : 0,
                                                );
                                            }}
                                            ref={field.ref}
                                            step="0.5"
                                            type="number"
                                            value={
                                                field.value
                                                    ? Number(
                                                          WeightUnit.toDisplay(
                                                              field.value,
                                                              unitWeight,
                                                          ).toFixed(1),
                                                      )
                                                    : ''
                                            }
                                        />
                                        <FieldError
                                            errors={[fieldState.error]}
                                        />
                                    </Field>
                                )}
                            />
                        ))}
                    </div>
                )}
                <div className="flex flex-col items-start gap-3 md:flex-row">
                    <Button
                        className="gap-2"
                        disabled={
                            (!isPagePending && mine.data === undefined) ||
                            enroll.isPending ||
                            isEnrolled
                        }
                        type="submit"
                    >
                        {isEnrolled ? (
                            <>
                                <Check className="size-4" />{' '}
                                {t('programs.enrolledToProgram')}
                            </>
                        ) : (
                            <>
                                <Play className="size-4" />{' '}
                                {t(
                                    enroll.isPending
                                        ? 'programs.enrolling'
                                        : 'programs.enroll',
                                )}
                            </>
                        )}
                    </Button>
                    <Button
                        className="gap-2"
                        disabled={
                            (!isPagePending && mine.data === undefined) ||
                            clone.isPending ||
                            isCloned
                        }
                        onClick={() => clone.mutate({ id: programId })}
                        type="button"
                        variant="outline"
                    >
                        {isCloned ? (
                            <>
                                <Check className="size-4" />{' '}
                                {t('programs.addedToCustom')}
                            </>
                        ) : (
                            <>
                                <Copy className="size-4" />{' '}
                                {t(
                                    clone.isPending
                                        ? 'programs.cloning'
                                        : 'programs.clone',
                                )}
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </ToolPanel>
    );
}

function collectLiftsNeedingOneRm(
    blocks: readonly ProgramBlock[],
): Set<string> {
    const lifts = new Set<string>();
    for (const block of blocks) {
        if (block.kind === 'superset') {
            for (const slug of collectLiftsNeedingOneRm(block.group)) {
                lifts.add(slug);
            }
            continue;
        }
        if (block.kind === 'emom') continue;
        if (block.kind === 'pyramid') {
            if (block.setSchemes.some((s) => s.pct1rm !== undefined)) {
                lifts.add(block.exerciseSlug);
            }
            continue;
        }
        if (block.kind === 'topset_backoff') {
            lifts.add(block.exerciseSlug);
            continue;
        }
        if (block.pct1rm !== undefined) lifts.add(block.exerciseSlug);
    }
    return lifts;
}
