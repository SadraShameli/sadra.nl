import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useRouter } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

export function useStartWorkout() {
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    return useMutation(
        api.lifting.workout.start.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                await queryClient.invalidateQueries(
                    api.lifting.workout.pathFilter(),
                );
                router.push(routes.lifting.log);
            },
        }),
    );
}
