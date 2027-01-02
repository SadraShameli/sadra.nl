import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { currentPathname } from '~/lib/i18n/currentPathname';
import { useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';
import { useInvalidate } from '~/trpc/useInvalidate';

import { WORKOUT_LOG_SCOPE } from './log/workoutLogScope';

export function useStartWorkout(isOnLog: boolean) {
    const { t } = useText('lifting');
    const { lifting } = useTRPC();
    const router = useRouter();
    const invalidate = useInvalidate();
    return useMutation(
        lifting.workout.start.mutationOptions({
            onError: (error) => toast.error(error.message),
            onMutate: currentPathname,
            onSuccess: (
                { resumed },
                { programDayRef, routineId },
                pressedOn,
            ) => {
                if (
                    resumed &&
                    (routineId !== undefined || programDayRef !== undefined)
                )
                    toast.info(t('log.stillOpen'));
                const opensLog = !isOnLog && pressedOn === currentPathname();
                if (opensLog) router.push(routes.lifting.log);
                const refetchType = opensLog ? 'none' : 'active';
                return invalidate(
                    { ...lifting.workout.pathFilter(), refetchType },
                    { ...lifting.analytics.pathFilter(), refetchType },
                    { ...lifting.routine.list.pathFilter(), refetchType },
                );
            },
            scope: WORKOUT_LOG_SCOPE,
        }),
    );
}
