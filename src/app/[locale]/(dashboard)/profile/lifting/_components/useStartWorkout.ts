import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

export function useStartWorkout() {
    const { t } = useText('lifting');
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    return useMutation(
        api.lifting.workout.start.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async ({ resumed }, { routineId }) => {
                if (resumed && routineId !== undefined)
                    toast.info(t('log.stillOpen'));
                await queryClient.invalidateQueries(
                    api.lifting.workout.pathFilter(),
                );
                router.push(routes.lifting.log);
            },
        }),
    );
}
