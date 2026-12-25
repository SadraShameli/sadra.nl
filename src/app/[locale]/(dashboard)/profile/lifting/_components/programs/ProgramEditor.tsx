'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { type z } from 'zod';

import { ExerciseListEditor } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ExerciseListEditor';
import { SaveBar } from '~/components/dashboard';
import {
    FormControlField,
    FormNumberField,
    FormSelectField,
    FormTextField,
} from '~/components/FormFields';
import {
    useAskBeforeLosingChanges,
    useBlockNavigationWhile,
} from '~/components/NavigationBlocker';
import { TabsStrip } from '~/components/TabsStrip';
import { SwitchCard } from '~/components/ToggleCard';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { Field, FieldLabel, FieldRow } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { Switch } from '~/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { Textarea } from '~/components/ui/textarea';
import { useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { programWeekName } from '~/lib/lifting/programs/BuiltInProgramText';
import {
    type DayDraft,
    type ExerciseDraft,
    hasWeekProblem,
    type LoadedProgramDraft,
    MOST_DAYS,
    MOST_WEEKS,
    programDraftSchema,
    programInputOf,
    type WeekDraft,
} from '~/lib/lifting/programs/ProgramDraft';
import { blockSummary } from '~/lib/lifting/programs/programLifts';
import { isLightWeek } from '~/lib/lifting/programs/programWeeks';
import { type ProgramCategory } from '~/lib/lifting/types';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { DayGrid } from './ProgramSchedule';

const PROGRAM_AIMS = [
    'strength',
    'hypertrophy',
    'powerlifting',
    'general',
] as const satisfies readonly ProgramCategory[];

const DAY_NAME_LIMIT = 128;
const SAME_WEEK_SWITCH_ID = 'program-same-every-week';
const LIGHT_WEEK_SWITCH_ID = 'program-light-week';

export function ProgramEditor({
    draft: { sources, values },
    program,
}: {
    readonly draft: LoadedProgramDraft;
    readonly program?: { readonly id: string; readonly slug: string };
}) {
    const { format, t } = useText('lifting');
    const common = useText('common');
    const router = useRouter();
    const [shownWeekId, setShownWeekId] = useState(values.weeks[0]?.id ?? '');
    const [isAskingFirstWeek, setIsAskingFirstWeek] = useState(false);
    const form = useForm<
        z.input<typeof programDraftSchema>,
        unknown,
        z.output<typeof programDraftSchema>
    >({
        defaultValues: values,
        resolver: zodResolver(programDraftSchema),
    });
    const { isDirty, isSubmitted } = form.formState;
    const weeks = useWatch({ control: form.control, name: 'weeks' });
    const isSame = useWatch({ control: form.control, name: 'isSameEveryWeek' });
    const save = useSaveProgram(program, () => {
        form.reset(form.getValues());
    });
    useBlockNavigationWhile(isDirty);
    const askBeforeLosing = useAskBeforeLosingChanges();
    const { reset } = form;
    useEffect(() => () => reset(values), [reset, values]);

    const shownWeek = weeks.find(({ id }) => id === shownWeekId) ?? weeks[0];
    const setWeeks = (next: readonly WeekDraft[]) =>
        form.setValue('weeks', next, {
            shouldDirty: true,
            shouldValidate: isSubmitted,
        });
    const changeWeek = (changed: WeekDraft) =>
        setWeeks(
            weeks.map((week) => (week.id === changed.id ? changed : week)),
        );
    const setIsSame = (isOn: boolean) =>
        form.setValue('isSameEveryWeek', isOn, { shouldDirty: true });
    const keepFirstWeek = () => {
        const [first] = weeks;
        if (first === undefined) return;
        form.setValue('lengthWeeks', weeks.length);
        setWeeks([{ ...first, name: undefined }]);
        setShownWeekId(first.id);
        setIsSame(true);
    };
    const splitWeeks = () => {
        const [first] = weeks;
        if (first === undefined) return;
        const length = form.getValues('lengthWeeks');
        const count = Number.isSafeInteger(length)
            ? Math.min(Math.max(length, 1), MOST_WEEKS)
            : 1;
        form.setValue('lengthWeeks', count);
        setWeeks([
            first,
            ...Array.from({ length: count - 1 }, () => copyOfWeek(first)),
        ]);
        setIsSame(false);
    };

    const submit = form.handleSubmit(
        ({ category, ...draft }) => {
            save.run(programInputOf({ ...draft, category }, sources));
        },
        () => {
            const faulty = form
                .getValues('weeks')
                .find((week) => hasWeekProblem(week));
            if (faulty === undefined) return;
            setShownWeekId(faulty.id);
            toast.error(t('programs.editor.fixDays'));
        },
    );

    const aims: readonly ('' | ProgramCategory)[] =
        values.category === 'beginner'
            ? [...PROGRAM_AIMS, 'beginner']
            : PROGRAM_AIMS;

    return (
        <form
            className="flex flex-col gap-6"
            noValidate
            onSubmit={(event) => void submit(event)}
        >
            <ToolPanel title={t('programs.editor.details')}>
                <FieldRow columns={2}>
                    <FormTextField
                        control={form.control}
                        label={t('programs.editor.name')}
                        name="name"
                        placeholder={t('programs.editor.namePlaceholder')}
                    />
                    <FormSelectField
                        control={form.control}
                        keyOf={String}
                        label={t('programs.editor.aim')}
                        name="category"
                        options={aims.map((aim) => ({
                            label:
                                aim === ''
                                    ? ''
                                    : t(`labels.programCategories.${aim}`),
                            value: aim,
                        }))}
                        placeholder={t('programs.editor.aimPlaceholder')}
                    />
                </FieldRow>
                <FormControlField
                    control={form.control}
                    isOptional
                    label={t('programs.editor.description')}
                    name="description"
                >
                    {({ describedBy, field, id, isInvalid }) => (
                        <Textarea
                            {...field}
                            aria-describedby={describedBy}
                            aria-invalid={isInvalid}
                            id={id}
                            rows={2}
                        />
                    )}
                </FormControlField>
                <SwitchCard
                    checked={isSame}
                    description={t('programs.editor.sameEveryWeekHint')}
                    id={SAME_WEEK_SWITCH_ID}
                    label={t('programs.editor.sameEveryWeek')}
                    onCheckedChange={(isOn) => {
                        if (!isOn) splitWeeks();
                        else if (weeks.length === 1) setIsSame(true);
                        else setIsAskingFirstWeek(true);
                    }}
                />
                {isSame && (
                    <FieldRow columns={4} isPairedOnPhone>
                        <FormNumberField
                            control={form.control}
                            isInteger
                            label={t('programs.editor.weeks')}
                            name="lengthWeeks"
                            placeholder="8"
                        />
                    </FieldRow>
                )}
            </ToolPanel>
            {!isSame && shownWeek !== undefined && (
                <WeekPicker
                    onAdd={() => {
                        const last = weeks.at(-1);
                        if (last === undefined) return;
                        const added = copyOfWeek(last);
                        setWeeks([...weeks, added]);
                        setShownWeekId(added.id);
                    }}
                    onLightChange={(isDeload) =>
                        changeWeek({
                            ...shownWeek,
                            days: shownWeek.days.map((day) => ({
                                ...day,
                                isDeload,
                            })),
                        })
                    }
                    onRemove={() => {
                        const index = weeks.indexOf(shownWeek);
                        const rest = weeks.filter(
                            ({ id }) => id !== shownWeek.id,
                        );
                        setWeeks(rest);
                        setShownWeekId(rest[Math.max(index - 1, 0)]?.id ?? '');
                    }}
                    onShow={setShownWeekId}
                    shown={shownWeek}
                    weeks={weeks}
                />
            )}
            {shownWeek !== undefined && (
                <DaysEditor
                    isShowingProblems={isSubmitted}
                    notesOf={({ isKept, source }) => {
                        const block =
                            source === null ? undefined : sources[source];
                        if (block === undefined) return [];
                        if (isKept)
                            return [
                                blockSummary({ format, t }, block),
                                t('programs.editor.keptHint'),
                            ];
                        return block.kind === 'straight' &&
                            block.rpe !== undefined
                            ? [
                                  t('programs.editor.effort', {
                                      effort: format.number(block.rpe, 1),
                                  }),
                              ]
                            : [];
                    }}
                    onChange={changeWeek}
                    week={shownWeek}
                />
            )}
            <SaveBar
                cancel={
                    <Button
                        disabled={save.isPending}
                        onClick={() =>
                            askBeforeLosing(() =>
                                router.push(
                                    program === undefined
                                        ? routes.lifting.programs
                                        : routes.lifting.program(program.slug),
                                ),
                            )
                        }
                        type="button"
                        variant="outline"
                    >
                        {common.t('actions.cancel')}
                    </Button>
                }
                save={
                    <Button disabled={save.isPending} type="submit">
                        {save.isPending
                            ? common.t('actions.saving')
                            : t(
                                  program === undefined
                                      ? 'programs.add'
                                      : 'shared.save',
                              )}
                    </Button>
                }
            />
            <ConfirmDialog
                confirmLabel={t('programs.editor.useFirstWeek')}
                description={t('programs.editor.useFirstWeekDescription')}
                onConfirm={keepFirstWeek}
                onOpenChange={setIsAskingFirstWeek}
                open={isAskingFirstWeek}
                title={t('programs.editor.useFirstWeekTitle')}
            />
        </form>
    );
}

function copyOfDay(day: DayDraft): DayDraft {
    return {
        ...day,
        exercises: day.exercises.map((exercise) => ({
            ...exercise,
            id: crypto.randomUUID(),
        })),
        id: crypto.randomUUID(),
    };
}

function copyOfWeek({ days }: WeekDraft): WeekDraft {
    return {
        days: days.map((day) => copyOfDay(day)),
        id: crypto.randomUUID(),
    };
}

function DayEditor({
    day,
    dayNumber,
    isOnlyDay,
    isShowingProblems,
    notesOf,
    onChange,
    onRemove,
}: {
    readonly day: DayDraft;
    readonly dayNumber: number;
    readonly isOnlyDay: boolean;
    readonly isShowingProblems: boolean;
    readonly notesOf: (exercise: ExerciseDraft) => readonly string[];
    readonly onChange: (changes: Partial<DayDraft>) => void;
    readonly onRemove: () => void;
}) {
    const { t } = useText('lifting');
    const label = t('programs.day', { day: dayNumber });
    const nameId = `${day.id}-name`;
    return (
        <ToolPanel
            actions={
                !isOnlyDay && (
                    <Button
                        aria-label={t('programs.editor.removeDay', {
                            day: label,
                        })}
                        className="-mr-2"
                        onClick={onRemove}
                        size="icon-sm"
                        type="button"
                        variant="destructive-ghost"
                    >
                        <Trash2 />
                    </Button>
                )
            }
            title={label}
        >
            <Field>
                <FieldLabel htmlFor={nameId} isOptional>
                    {t('programs.editor.dayName')}
                </FieldLabel>
                <Input
                    autoComplete="off"
                    id={nameId}
                    maxLength={DAY_NAME_LIMIT}
                    onChange={(event) => onChange({ name: event.target.value })}
                    placeholder={t('programs.editor.dayNamePlaceholder')}
                    value={day.name}
                />
            </Field>
            <ExerciseListEditor
                exercises={day.exercises}
                isShowingProblems={isShowingProblems}
                notesOf={notesOf}
                onChange={(exercises) => onChange({ exercises })}
            />
        </ToolPanel>
    );
}

function DaysEditor({
    isShowingProblems,
    notesOf,
    onChange,
    week,
}: {
    readonly isShowingProblems: boolean;
    readonly notesOf: (exercise: ExerciseDraft) => readonly string[];
    readonly onChange: (week: WeekDraft) => void;
    readonly week: WeekDraft;
}) {
    const { t } = useText('lifting');
    const { days } = week;
    const changeDay = (id: string, changes: Partial<DayDraft>) =>
        onChange({
            ...week,
            days: days.map((day) =>
                day.id === id ? { ...day, ...changes } : day,
            ),
        });
    return (
        <div className="flex flex-col gap-6">
            <DayGrid count={2}>
                {days.map((day, index) => (
                    <DayEditor
                        day={day}
                        dayNumber={index + 1}
                        isOnlyDay={days.length === 1}
                        isShowingProblems={isShowingProblems}
                        key={day.id}
                        notesOf={notesOf}
                        onChange={(changes) => changeDay(day.id, changes)}
                        onRemove={() =>
                            onChange({
                                ...week,
                                days: days.filter(({ id }) => id !== day.id),
                            })
                        }
                    />
                ))}
            </DayGrid>
            {days.length < MOST_DAYS && (
                <Button
                    className="w-fit"
                    onClick={() =>
                        onChange({
                            ...week,
                            days: [
                                ...days,
                                {
                                    exercises: [],
                                    id: crypto.randomUUID(),
                                    isDeload: isLightWeek(days),
                                    name: '',
                                },
                            ],
                        })
                    }
                    type="button"
                    variant="outline"
                >
                    <Plus />
                    {t('programs.editor.addDay')}
                </Button>
            )}
        </div>
    );
}

function useSaveProgram(
    program: undefined | { readonly id: string; readonly slug: string },
    onSaved: () => void,
) {
    const { t } = useText('lifting');
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const options = {
        onError: (error: { readonly message: string }) => {
            toast.error(error.message);
        },
        onSuccess: async ({ slug }: { readonly slug: string }) => {
            onSaved();
            toast.success(
                t(
                    program === undefined
                        ? 'programs.addedToast'
                        : 'programs.updatedToast',
                ),
            );
            await queryClient.invalidateQueries(
                api.lifting.program.listMine.pathFilter(),
            );
            router.push(routes.lifting.program(slug));
            router.refresh();
        },
    };
    const create = useMutation(
        api.lifting.program.createCustom.mutationOptions(options),
    );
    const update = useMutation(
        api.lifting.program.updateCustom.mutationOptions(options),
    );
    return {
        isPending: create.isPending || update.isPending,
        run: (input: Parameters<typeof create.mutate>[0]) => {
            if (program === undefined) create.mutate(input);
            else update.mutate({ ...input, id: program.id });
        },
    };
}

function WeekPicker({
    onAdd,
    onLightChange,
    onRemove,
    onShow,
    shown,
    weeks,
}: {
    readonly onAdd: () => void;
    readonly onLightChange: (isLight: boolean) => void;
    readonly onRemove: () => void;
    readonly onShow: (weekId: string) => void;
    readonly shown: WeekDraft;
    readonly weeks: readonly WeekDraft[];
}) {
    const { t } = useText('lifting');
    return (
        <div className="flex flex-col gap-4">
            <Tabs onValueChange={onShow} value={shown.id}>
                <TabsStrip activeKey={shown.id}>
                    <TabsList className="w-max min-w-full justify-start">
                        {weeks.map(({ id, name }, index) => (
                            <TabsTrigger key={id} value={id}>
                                {programWeekName(t, name, index + 1)}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </TabsStrip>
            </Tabs>
            <div className="flex flex-wrap items-center gap-2">
                <Button
                    disabled={weeks.length >= MOST_WEEKS}
                    onClick={onAdd}
                    type="button"
                    variant="outline"
                >
                    <Plus />
                    {t('programs.editor.addWeek')}
                </Button>
                {weeks.length > 1 && (
                    <Button
                        onClick={onRemove}
                        type="button"
                        variant="destructive"
                    >
                        <Trash2 />
                        {t('programs.editor.removeWeek')}
                    </Button>
                )}
                <div className="flex items-center gap-2 md:ml-auto">
                    <Switch
                        checked={isLightWeek(shown.days)}
                        id={LIGHT_WEEK_SWITCH_ID}
                        onCheckedChange={onLightChange}
                    />
                    <Label htmlFor={LIGHT_WEEK_SWITCH_ID}>
                        {t('programs.lightWeek')}
                    </Label>
                </div>
            </div>
        </div>
    );
}
