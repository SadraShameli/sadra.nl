'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Dumbbell, History, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { LoadedContent, LoadNotice } from '~/components/LoadedContent';
import { deleteRowAction, RowActionsMenu } from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { Spinner } from '~/components/ui/spinner';
import { Link, useRouter } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

type Routine = RouterOutputs['lifting']['routine']['list'][number];

const ROUTINE_GRID_CLASS = 'grid grid-cols-1 gap-3 md:grid-cols-2';

export function RoutinesView() {
    const t = useTranslations('lifting');
    const api = useTRPC();
    const routines = useQuery(api.lifting.routine.list.queryOptions());

    if (routines.isPending) {
        return (
            <ul className={ROUTINE_GRID_CLASS}>
                <li inert>
                    <PendingRoutine />
                </li>
            </ul>
        );
    }
    if (routines.isError && routines.data === undefined) {
        return <LoadNotice noun={t('nouns.routines')} query={routines} />;
    }
    return routines.data.length === 0 ? (
        <EmptyStatePanel
            action={
                <Button asChild className="gap-2">
                    <Link href={routes.lifting.history}>
                        <History className="size-4" />
                        {t('routines.openHistory')}
                    </Link>
                </Button>
            }
            description={t('routines.emptyDescription')}
            icon={Dumbbell}
            title={t('routines.emptyTitle')}
        />
    ) : (
        <LoadedContent noun={t('nouns.routines')} query={routines}>
            <RoutinesList routines={routines.data} />
        </LoadedContent>
    );
}

function ignoreDeletion(): void {
    return;
}

function PendingRoutine() {
    const t = useTranslations('lifting');
    return (
        <ToolPanel
            actions={
                <RowActionsMenu
                    actions={[
                        deleteRowAction({
                            description: '',
                            onDelete: ignoreDeletion,
                            title: t('routines.deleteTitle'),
                        }),
                    ]}
                    label=""
                />
            }
            description={<SkeletonText />}
            title={<SkeletonText className="w-40" />}
        >
            <Button className="w-full gap-2" type="button">
                <Play className="size-4" /> {t('routines.start')}
            </Button>
        </ToolPanel>
    );
}

function RoutinesList({ routines }: { routines: readonly Routine[] }) {
    const t = useTranslations('lifting');
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const routineDeletion = useMutation(
        api.lifting.routine.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () =>
                queryClient.invalidateQueries(
                    api.lifting.routine.list.pathFilter(),
                ),
        }),
    );
    const startWorkout = useMutation(
        api.lifting.workout.start.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () => router.push(routes.lifting.log),
        }),
    );

    return (
        <ul className={ROUTINE_GRID_CLASS}>
            {routines.map((r) => {
                const isStarting =
                    startWorkout.isPending &&
                    startWorkout.variables.routineId === r.id;
                return (
                    <li key={r.id}>
                        <ToolPanel
                            actions={
                                <RowActionsMenu
                                    actions={[
                                        deleteRowAction({
                                            description: t(
                                                'routines.deleteDescription',
                                                { name: r.name },
                                            ),
                                            onDelete: () =>
                                                routineDeletion.mutate({
                                                    id: r.id,
                                                }),
                                            title: t('routines.deleteTitle'),
                                        }),
                                    ]}
                                    isPending={
                                        routineDeletion.isPending &&
                                        routineDeletion.variables.id === r.id
                                    }
                                    label={r.name}
                                />
                            }
                            description={
                                r.blocks === null
                                    ? t('routines.unreadable')
                                    : t('routines.exerciseCount', {
                                          count: r.blocks.length,
                                      })
                            }
                            title={r.name}
                        >
                            <Button
                                className="w-full gap-2"
                                disabled={
                                    startWorkout.isPending || r.blocks === null
                                }
                                onClick={() =>
                                    startWorkout.mutate({ routineId: r.id })
                                }
                                type="button"
                            >
                                {isStarting ? (
                                    <Spinner />
                                ) : (
                                    <Play className="size-4" />
                                )}{' '}
                                {t('routines.start')}
                            </Button>
                        </ToolPanel>
                    </li>
                );
            })}
        </ul>
    );
}
