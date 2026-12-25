'use client';

import { GripVertical, Trash2 } from 'lucide-react';
import { type ReactNode, useId } from 'react';

import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Button } from '~/components/ui/button';
import { Field, FieldError, FieldLabel, FieldRow } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Sortable,
    SortableContent,
    SortableItem,
    SortableItemHandle,
} from '~/components/ui/sortable';
import { useText } from '~/lib/i18n/useText';
import {
    type ExerciseDraft,
    ExerciseField,
    exerciseProblems,
    type ExerciseProblems,
} from '~/lib/lifting/programs/ProgramDraft';

import { AddExerciseSheet } from './log/AddExerciseSheet';

export function ExerciseListEditor({
    exercises,
    isRoutine = false,
    isShowingProblems,
    notesOf,
    onChange,
}: {
    readonly exercises: readonly ExerciseDraft[];
    readonly isRoutine?: boolean;
    readonly isShowingProblems: boolean;
    readonly notesOf?: (exercise: ExerciseDraft) => readonly string[];
    readonly onChange: (exercises: readonly ExerciseDraft[]) => void;
}) {
    const { t } = useText('lifting');
    const change = (id: string, changes: Partial<ExerciseDraft>) =>
        onChange(
            exercises.map((exercise) =>
                exercise.id === id ? { ...exercise, ...changes } : exercise,
            ),
        );
    return (
        <div className="flex flex-col gap-4">
            {exercises.length === 0 ? (
                isShowingProblems ? (
                    <FieldError>{t('exerciseList.missing')}</FieldError>
                ) : (
                    <p className="m-0 text-sm text-ink-muted">
                        {t('exerciseList.empty')}
                    </p>
                )
            ) : (
                <Sortable
                    getItemLabel={(id) =>
                        exercises.find((exercise) => exercise.id === id)
                            ?.name ?? ''
                    }
                    onValueChange={(ids) =>
                        onChange(
                            exercises.toSorted(
                                (first, second) =>
                                    ids.indexOf(first.id) -
                                    ids.indexOf(second.id),
                            ),
                        )
                    }
                    value={exercises.map(({ id }) => id)}
                >
                    <SortableContent asChild>
                        <ol className="m-0 flex list-none flex-col divide-y divide-line p-0">
                            {exercises.map((exercise) => (
                                <SortableItem
                                    asChild
                                    key={exercise.id}
                                    value={exercise.id}
                                >
                                    <li className="flex flex-col gap-3 bg-card py-4 first:pt-0 last:pb-0">
                                        <ExerciseTitle
                                            name={exercise.name}
                                            onRemove={() =>
                                                onChange(
                                                    exercises.filter(
                                                        ({ id }) =>
                                                            id !== exercise.id,
                                                    ),
                                                )
                                            }
                                        />
                                        {!exercise.isKept && (
                                            <ExerciseFields
                                                exercise={exercise}
                                                isRoutine={isRoutine}
                                                onChange={(changes) =>
                                                    change(exercise.id, changes)
                                                }
                                                problems={
                                                    isShowingProblems
                                                        ? exerciseProblems(
                                                              exercise,
                                                              {
                                                                  isRoutine,
                                                              },
                                                          )
                                                        : {}
                                                }
                                            />
                                        )}
                                        {notesOf?.(exercise).map((note) => (
                                            <p
                                                className="m-0 text-sm text-pretty text-ink-muted"
                                                key={note}
                                            >
                                                {note}
                                            </p>
                                        ))}
                                    </li>
                                </SortableItem>
                            ))}
                        </ol>
                    </SortableContent>
                </Sortable>
            )}
            <div>
                <AddExerciseSheet
                    onAdd={({ isCustom, name, slug }) =>
                        onChange([
                            ...exercises,
                            {
                                id: crypto.randomUUID(),
                                isCustom,
                                isKept: false,
                                name,
                                percent: '',
                                reps: '',
                                sets: '',
                                slug,
                                source: null,
                            },
                        ])
                    }
                />
            </div>
        </div>
    );
}

function DraftField({
    children,
    isOptional = false,
    label,
    problem,
}: {
    readonly children: (field: {
        readonly 'aria-invalid': boolean;
        readonly id: string;
    }) => ReactNode;
    readonly isOptional?: boolean;
    readonly label: string;
    readonly problem: string | undefined;
}) {
    const id = useId();
    const isInvalid = problem !== undefined;
    return (
        <Field data-invalid={isInvalid}>
            <FieldLabel htmlFor={id} isOptional={isOptional}>
                {label}
            </FieldLabel>
            {children({ 'aria-invalid': isInvalid, id })}
            <FieldError errors={[{ message: problem }]} />
        </Field>
    );
}

function ExerciseFields({
    exercise,
    isRoutine,
    onChange,
    problems,
}: {
    readonly exercise: ExerciseDraft;
    readonly isRoutine: boolean;
    readonly onChange: (changes: Partial<ExerciseDraft>) => void;
    readonly problems: ExerciseProblems;
}) {
    const { t } = useText('lifting');
    return (
        <FieldRow columns={isRoutine ? 2 : 3} isPairedOnPhone>
            <DraftField
                label={t('exerciseList.sets')}
                problem={problems[ExerciseField.Sets]}
            >
                {(field) => (
                    <TypedNumberInput
                        {...field}
                        autoComplete="off"
                        inputMode="numeric"
                        onChange={(sets) => onChange({ sets })}
                        placeholder="3"
                        value={exercise.sets}
                    />
                )}
            </DraftField>
            <DraftField
                isOptional={isRoutine}
                label={t('exerciseList.reps')}
                problem={problems[ExerciseField.Reps]}
            >
                {(field) => (
                    <Input
                        {...field}
                        autoComplete="off"
                        onChange={(event) =>
                            onChange({ reps: event.target.value })
                        }
                        placeholder={isRoutine ? '8' : '8-12'}
                        value={exercise.reps}
                    />
                )}
            </DraftField>
            {!isRoutine && (
                <DraftField
                    isOptional
                    label={t('exerciseList.percent')}
                    problem={problems[ExerciseField.Percent]}
                >
                    {(field) => (
                        <TypedNumberInput
                            {...field}
                            autoComplete="off"
                            inputMode="decimal"
                            onChange={(percent) => onChange({ percent })}
                            placeholder="75"
                            value={exercise.percent}
                        />
                    )}
                </DraftField>
            )}
        </FieldRow>
    );
}

function ExerciseTitle({
    name,
    onRemove,
}: {
    readonly name: string;
    readonly onRemove: () => void;
}) {
    const { t } = useText('lifting');
    return (
        <div className="flex items-center gap-2">
            <SortableItemHandle asChild>
                <Button
                    aria-label={t('exerciseList.drag', { name })}
                    className="-ml-2 shrink-0 text-ink-muted"
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                >
                    <GripVertical />
                </Button>
            </SortableItemHandle>
            <p className="m-0 min-w-0 flex-1 text-sm font-medium wrap-anywhere text-ink">
                {name}
            </p>
            <Button
                aria-label={t('exerciseList.remove', { name })}
                className="-mr-2 shrink-0"
                onClick={onRemove}
                size="icon-sm"
                type="button"
                variant="destructive-ghost"
            >
                <Trash2 />
            </Button>
        </div>
    );
}
