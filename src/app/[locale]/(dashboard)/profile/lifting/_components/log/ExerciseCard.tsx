'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, Dumbbell, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
    setResultText,
    type SetUnits,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/setText';
import { PlateVisualizer } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/PlateVisualizer';
import { useIsPagePending } from '~/components/PendingPage';
import { RowActionKind, RowActionsMenu } from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { type LoggedSet, type SetValues } from './setForm';
import { SET_GRID_CLASS, SetRow } from './SetRow';

type WorkoutExercise = NonNullable<
    RouterOutputs['lifting']['workout']['getActive']
>['exercises'][number];

export function ExerciseCard({
    availablePlatesKg,
    barWeightKg,
    defaultRestSeconds,
    onRequestRest,
    onUnsavedChange,
    unitDistance,
    unitWeight,
    workoutExercise: { exercise, id, sets },
}: SetUnits & {
    readonly availablePlatesKg: readonly number[];
    readonly barWeightKg: number;
    readonly defaultRestSeconds: number;
    readonly onRequestRest: (seconds: number) => void;
    readonly onUnsavedChange: (setId: string, isUnsaved: boolean) => void;
    readonly workoutExercise: WorkoutExercise;
}) {
    const text = useText('lifting');
    const { t } = text;
    const isPending = useIsPagePending();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const [arePlatesOpen, setArePlatesOpen] = useState(false);
    const [isFolded, setIsFolded] = useState(false);
    const settled = {
        onError: (error: { readonly message: string }) =>
            toast.error(error.message),
        onSuccess: () =>
            queryClient.invalidateQueries(
                api.lifting.workout.getActive.pathFilter(),
            ),
    };
    const addSet = useMutation(api.lifting.set.create.mutationOptions(settled));
    const updateSet = useMutation(
        api.lifting.set.update.mutationOptions(settled),
    );
    const completeSet = useMutation(
        api.lifting.set.complete.mutationOptions(settled),
    );
    const deleteSet = useMutation(
        api.lifting.set.delete.mutationOptions(settled),
    );
    const removeExercise = useMutation(
        api.lifting.workout.removeExercise.mutationOptions(settled),
    );

    const isCardio = exercise.equipment === 'cardio';
    const doneSets = sets.filter(({ completedAt }) => completedAt !== null);
    const lastDone = doneSets.at(-1);
    const lastResult =
        lastDone === undefined
            ? null
            : setResultText(text, lastDone, { unitDistance, unitWeight });
    const lastSet = sets.at(-1);
    const nextSet =
        sets.find(({ completedAt }) => completedAt === null) ?? lastSet;

    const wasSetSaved = async (
        set: LoggedSet,
        values: SetValues,
    ): Promise<boolean> => {
        try {
            await updateSet.mutateAsync({
                ...values,
                id: set.id,
                notes: set.notes,
                type: set.type,
            });
            if (set.completedAt === null) {
                await completeSet.mutateAsync({ id: set.id });
                onRequestRest(
                    exercise.defaultRestSeconds ?? defaultRestSeconds,
                );
            }
            return true;
        } catch {
            return false;
        }
    };

    return (
        <ToolPanel
            actions={
                <div className="flex items-center gap-1 max-md:-ml-2 md:-mr-2">
                    {!isCardio && (
                        <IconToggle
                            icon={Dumbbell}
                            isPressed={arePlatesOpen}
                            label={t('log.togglePlates')}
                            onToggle={() => {
                                setArePlatesOpen(!arePlatesOpen);
                                setIsFolded(false);
                            }}
                        />
                    )}
                    <RowActionsMenu
                        actions={[
                            {
                                confirm: {
                                    confirmLabel: t('log.remove'),
                                    description: t(
                                        'log.removeExerciseDescription',
                                    ),
                                    title: t('log.removeExerciseTitle', {
                                        exercise: exercise.name,
                                    }),
                                },
                                icon: Trash2,
                                isDestructive: true,
                                kind: RowActionKind.Select,
                                label: t('log.removeExercise'),
                                onSelect: () => removeExercise.mutate({ id }),
                            },
                        ]}
                        isPending={removeExercise.isPending}
                        label={exercise.name}
                    />
                    <IconToggle
                        icon={ChevronDown}
                        iconClassName={cn(
                            'transition-transform',
                            !isFolded && 'rotate-180',
                        )}
                        isPressed={isFolded}
                        label={t(
                            isFolded
                                ? 'log.unfoldExercise'
                                : 'log.foldExercise',
                        )}
                        onToggle={() => setIsFolded(!isFolded)}
                    />
                </div>
            }
            contentClassName={isFolded ? 'hidden' : 'gap-3'}
            description={
                isPending ? (
                    <SkeletonText className="w-32" />
                ) : (
                    [
                        t('log.setsDone', {
                            done: doneSets.length,
                            total: sets.length,
                        }),
                        lastResult === null
                            ? null
                            : t('log.lastSet', { result: lastResult }),
                    ]
                        .filter((part) => part !== null)
                        .join(' · ')
                )
            }
            title={
                isPending ? <SkeletonText className="w-40" /> : exercise.name
            }
        >
            {arePlatesOpen && (
                <PlateVisualizer
                    availableKg={availablePlatesKg}
                    barKg={barWeightKg}
                    targetKg={nextSet?.weightKg ?? barWeightKg}
                    unitWeight={unitWeight}
                />
            )}
            {sets.length > 0 && (
                <div>
                    <div
                        aria-hidden
                        className={cn(
                            SET_GRID_CLASS,
                            'border-b border-line-faint pb-2 text-sm font-medium max-md:hidden',
                        )}
                    >
                        <span>{t('workout.set')}</span>
                        <span>
                            {isCardio
                                ? t('log.distance', { unit: unitDistance })
                                : t('log.weight', { unit: unitWeight })}
                        </span>
                        <span>
                            {t(isCardio ? 'log.duration' : 'shared.reps')}
                        </span>
                        <span>RPE</span>
                    </div>
                    <ul className="flex flex-col divide-y divide-line-faint">
                        {sets.map((set) => (
                            <li key={set.id}>
                                <SetRow
                                    exerciseName={exercise.name}
                                    isBusy={
                                        updateSet.isPending ||
                                        completeSet.isPending
                                    }
                                    isCardio={isCardio}
                                    key={`${unitDistance}-${unitWeight}`}
                                    onDelete={() =>
                                        deleteSet.mutate({ id: set.id })
                                    }
                                    onSave={(values) =>
                                        wasSetSaved(set, values)
                                    }
                                    onUnsavedChange={onUnsavedChange}
                                    set={set}
                                    unitDistance={unitDistance}
                                    unitWeight={unitWeight}
                                />
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            <Button
                className="self-start"
                disabled={addSet.isPending}
                onClick={() =>
                    addSet.mutate({
                        distanceM: lastSet?.distanceM,
                        durationS: lastSet?.durationS,
                        reps: lastSet?.reps,
                        type: 'working',
                        weightKg: lastSet?.weightKg,
                        workoutExerciseId: id,
                    })
                }
                size="sm"
                type="button"
                variant="outline"
            >
                <Plus />
                {t('log.addSet')}
            </Button>
        </ToolPanel>
    );
}

function IconToggle({
    icon: Icon,
    iconClassName,
    isPressed,
    label,
    onToggle,
}: {
    readonly icon: typeof ChevronDown;
    readonly iconClassName?: string;
    readonly isPressed: boolean;
    readonly label: string;
    readonly onToggle: () => void;
}) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    aria-label={label}
                    aria-pressed={isPressed}
                    onClick={onToggle}
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                >
                    <Icon className={iconClassName} />
                </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
        </Tooltip>
    );
}
