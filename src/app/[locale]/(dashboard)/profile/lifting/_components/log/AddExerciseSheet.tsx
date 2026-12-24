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
import { Badge } from '~/components/ui/badge';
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
import { useTRPC } from '~/trpc/react';

const EXERCISE_LIMIT = 100;

interface AddExerciseSheetProperties {
    onAdd: (exerciseId: string) => void;
    triggerLabel?: string;
}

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
                className="gap-2"
                onClick={() => setOpen(true)}
                type="button"
                variant="outline"
            >
                <Plus className="size-4" />{' '}
                {triggerLabel ?? t('log.addExercise')}
            </Button>
            <CommandDialog onOpenChange={setOpen} open={open}>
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
                            <CommandEmpty>
                                <EmptyState
                                    description={t('log.noMatchesDescription')}
                                    icon={Search}
                                    size={EmptyStateSize.Compact}
                                    title={t('log.noMatchesTitle')}
                                />
                            </CommandEmpty>
                            <CommandGroup>
                                {exercises.data?.map((ex) => {
                                    const pick = () => {
                                        onAdd(ex.id);
                                        setOpen(false);
                                        setQuery('');
                                    };
                                    return (
                                        <CommandItem
                                            key={ex.id}
                                            keywords={[
                                                equipmentName(t, ex.equipment),
                                                muscleName(t, ex.primaryMuscle),
                                            ]}
                                            onSelect={pick}
                                            value={`${ex.name}-${ex.id}`}
                                        >
                                            <div className="flex w-full items-center justify-between">
                                                <div>
                                                    <p className="text-sm font-medium text-foreground/90">
                                                        {ex.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {equipmentName(
                                                            t,
                                                            ex.equipment,
                                                        )}{' '}
                                                        ·{' '}
                                                        {muscleName(
                                                            t,
                                                            ex.primaryMuscle,
                                                        )}
                                                    </p>
                                                </div>
                                                {ex.isCustom && (
                                                    <Badge>
                                                        {t('shared.custom')}
                                                    </Badge>
                                                )}
                                            </div>
                                        </CommandItem>
                                    );
                                })}
                            </CommandGroup>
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
