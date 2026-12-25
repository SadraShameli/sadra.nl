'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, Play } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { LoadNotice } from '~/components/LoadedContent';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import {
    deleteRowAction,
    editRowAction,
    RowActionsMenu,
} from '~/components/RowActionsMenu';
import { SampledText } from '~/components/SampledText';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { useDisplayDateTime } from '~/components/useDisplayDateTime';
import { Link, useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    exerciseNameOf,
    type ExerciseNames,
} from '~/lib/lifting/exerciseNames';
import { routes } from '~/lib/site/routes';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { PENDING_ROUTINES } from './pendingRecords';
import { type EditedRoutine, RoutineDialog } from './RoutineDialog';

type Routine = RouterOutputs['lifting']['routine']['list'][number];

const NAME_SEPARATOR = ', ';

export function RoutinesView({
    exerciseNames,
}: {
    readonly exerciseNames: ExerciseNames;
}) {
    const { t } = useText('lifting');
    const api = useTRPC();
    const [editing, setEditing] = useState<EditedRoutine | null>(null);
    const routines = useQuery(api.lifting.routine.list.queryOptions());
    if (routines.isError && routines.data === undefined) {
        return <LoadNotice noun={t('nouns.routines')} query={routines} />;
    }
    const rows = routines.data ?? PENDING_ROUTINES;
    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={t('nouns.routines')} query={routines} />
            {rows.length === 0 ? (
                <EmptyStatePanel
                    action={
                        <Button asChild>
                            <Link href={routes.lifting.log}>
                                <Play />
                                {t('shared.startWorkout')}
                            </Link>
                        </Button>
                    }
                    description={t('routines.emptyDescription')}
                    icon={ClipboardList}
                    title={t('routines.emptyTitle')}
                />
            ) : (
                <Card>
                    <CardContent>
                        <ul className="m-0 flex list-none flex-col divide-y divide-line p-0">
                            {rows.map((routine) => (
                                <RoutineRow
                                    exerciseNames={exerciseNames}
                                    key={routine.id}
                                    onEdit={setEditing}
                                    routine={routine}
                                />
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            )}
            {editing !== null && (
                <RoutineDialog
                    names={exerciseNames}
                    onClose={() => setEditing(null)}
                    routine={editing}
                />
            )}
        </div>
    );
}

function RoutineRow({
    exerciseNames,
    onEdit,
    routine: { blocks, id, lastStartedAt, name },
}: {
    readonly exerciseNames: ExerciseNames;
    readonly onEdit: (routine: EditedRoutine) => void;
    readonly routine: Routine;
}) {
    const { t } = useText('lifting');
    const isPagePending = useIsPagePending();
    const formatDateTime = useDisplayDateTime();
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const remove = useMutation(
        api.lifting.routine.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('routines.deleted'));
                await queryClient.invalidateQueries(
                    api.lifting.routine.list.pathFilter(),
                );
            },
        }),
    );
    const start = useMutation(
        api.lifting.workout.start.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () => router.push(routes.lifting.log),
        }),
    );
    const edit = () => {
        if (blocks !== null) onEdit({ blocks, id, name });
    };
    const exercises =
        blocks === null
            ? t('routines.unreadable')
            : blocks
                  .map(({ exerciseSlug }) =>
                      exerciseNameOf(exerciseNames, exerciseSlug),
                  )
                  .join(NAME_SEPARATOR);
    const lastDone =
        lastStartedAt === null
            ? t('routines.neverDone')
            : t('routines.lastDone', { date: formatDateTime(lastStartedAt) });
    return (
        <li className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,1fr)_auto_auto]">
            <div className="flex min-w-0 flex-col gap-1">
                <PanelSubheading className="text-base wrap-anywhere">
                    {isPagePending ? (
                        <SampledText>{name}</SampledText>
                    ) : blocks === null ? (
                        name
                    ) : (
                        <Button
                            className="h-auto justify-start p-0 text-left text-base font-medium whitespace-normal text-ink after:absolute after:inset-0"
                            onClick={edit}
                            type="button"
                            variant="link"
                        >
                            {name}
                        </Button>
                    )}
                </PanelSubheading>
                <p className="m-0 max-w-3xl text-sm text-pretty text-ink">
                    {isPagePending ? (
                        <SampledText>{exercises}</SampledText>
                    ) : (
                        exercises
                    )}
                </p>
                <p className="m-0 text-sm text-ink-muted tabular-nums">
                    {isPagePending ? (
                        <SampledText>{lastDone}</SampledText>
                    ) : (
                        lastDone
                    )}
                </p>
            </div>
            <Button
                className="relative z-1 w-fit max-md:row-start-2 md:-mt-1"
                disabled={start.isPending || blocks === null}
                onClick={() => start.mutate({ routineId: id })}
                size="sm"
                type="button"
                variant="outline"
            >
                <Play />
                {t(start.isPending ? 'shared.starting' : 'routines.start')}
            </Button>
            <div className="relative z-1 -mt-1 max-md:col-start-2 max-md:row-start-1">
                <RowActionsMenu
                    actions={[
                        ...(blocks === null ? [] : [editRowAction(edit)]),
                        deleteRowAction({
                            description: t('routines.deleteDescription'),
                            onDelete: () => remove.mutate({ id }),
                            title: t('routines.deleteTitle', { name }),
                        }),
                    ]}
                    isPending={remove.isPending}
                    label={name}
                />
            </div>
        </li>
    );
}
