'use client';

import { useQuery } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import {
    equipmentName,
    muscleName,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/exerciseLabels';
import { ListLimitNote } from '~/components/ListLimitNote';
import { LoadNotice } from '~/components/LoadedContent';
import { Button } from '~/components/ui/button';
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '~/components/ui/command';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Skeleton } from '~/components/ui/skeleton';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

const EXERCISE_LIMIT = 100;

interface AddExerciseSheetProperties {
    onAdd: (exercise: Exercise) => void;
    triggerLabel?: string;
}

type Exercise = RouterOutputs['lifting']['exercise']['list'][number];

export function AddExerciseSheet({
    onAdd,
    triggerLabel,
}: AddExerciseSheetProperties) {
    const t = useTranslations('lifting');
    const api = useTRPC();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');

    useEffect(() => {
        const id = setTimeout(() => setDebouncedQuery(query), 250);
        return () => clearTimeout(id);
    }, [query]);

    const exercises = useQuery(
        api.lifting.exercise.list.queryOptions(
            {
                includeCustom: true,
                limit: EXERCISE_LIMIT,
                offset: 0,
                search: debouncedQuery,
            },
            { enabled: open },
        ),
    );

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                type="button"
                variant="outline"
            >
                <Plus />
                {triggerLabel ?? t('log.addExercise')}
            </Button>
            <CommandDialog
                description={t('log.pickExercise')}
                onOpenChange={setOpen}
                open={open}
                title={t('log.addExercise')}
            >
                <CommandInput
                    onValueChange={setQuery}
                    placeholder={t('log.searchExercises')}
                    value={query}
                />
                <LoadNotice
                    className="m-2 w-auto"
                    noun={t('exercises.noun')}
                    query={exercises}
                />
                <CommandList>
                    {open && exercises.isPending ? (
                        <div className="flex flex-col gap-2 p-2">
                            {Array.from({ length: 6 }, (_, index) => (
                                <Skeleton
                                    className="h-10 w-full rounded-lg"
                                    key={index}
                                />
                            ))}
                        </div>
                    ) : exercises.isError &&
                      exercises.data === undefined ? null : (
                        <>
                            <CommandEmpty className="flex justify-center px-4 py-6">
                                <EmptyState
                                    className="justify-center text-center"
                                    description={t('log.noMatchesDescription')}
                                    icon={Search}
                                    size={EmptyStateSize.Compact}
                                    title={t('log.noMatchesTitle')}
                                />
                            </CommandEmpty>
                            {[true, false].map((isCustom) => {
                                const group = exercises.data?.filter(
                                    (exercise) =>
                                        exercise.isCustom === isCustom,
                                );
                                return (
                                    group !== undefined &&
                                    group.length > 0 && (
                                        <CommandGroup
                                            heading={t(
                                                isCustom
                                                    ? 'log.ownExercises'
                                                    : 'log.builtInExercises',
                                            )}
                                            key={String(isCustom)}
                                        >
                                            {group.map((exercise) => (
                                                <ExerciseItem
                                                    exercise={exercise}
                                                    key={exercise.id}
                                                    onPick={() => {
                                                        onAdd(exercise);
                                                        setOpen(false);
                                                        setQuery('');
                                                    }}
                                                />
                                            ))}
                                        </CommandGroup>
                                    )
                                );
                            })}
                        </>
                    )}
                </CommandList>
                <ListLimitNote
                    className="border-t border-line-faint px-4 py-3"
                    count={exercises.data?.length ?? 0}
                    hint={t('exercises.searchForOthers')}
                    limit={EXERCISE_LIMIT}
                    noun="exercises"
                />
            </CommandDialog>
        </>
    );
}

function ExerciseItem({
    exercise: { equipment, id, name, primaryMuscle },
    onPick,
}: {
    readonly exercise: Exercise;
    readonly onPick: () => void;
}) {
    const t = useTranslations('lifting');
    const facts = [equipmentName(t, equipment), muscleName(t, primaryMuscle)];
    return (
        <CommandItem keywords={facts} onSelect={onPick} value={`${name}-${id}`}>
            <span className="flex flex-col">
                <span className="font-medium">{name}</span>
                <span className="text-xs text-muted-foreground">
                    {facts.join(' · ')}
                </span>
            </span>
        </CommandItem>
    );
}
