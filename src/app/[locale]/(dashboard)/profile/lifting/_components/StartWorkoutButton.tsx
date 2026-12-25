'use client';

import { Play } from 'lucide-react';
import { type ComponentProps } from 'react';

import { Button } from '~/components/ui/button';
import { useText } from '~/lib/i18n/useText';

import { useStartWorkout } from './useStartWorkout';

export function StartWorkoutButton({
    children,
    disabled = false,
    routineId,
    ...properties
}: Omit<ComponentProps<typeof Button>, 'asChild' | 'onClick' | 'type'> & {
    readonly routineId?: string;
}) {
    const { t } = useText('lifting');
    const start = useStartWorkout();
    return (
        <Button
            {...properties}
            disabled={disabled || start.isPending}
            onClick={() => start.mutate({ routineId })}
            type="button"
        >
            <Play />
            {start.isPending
                ? t('shared.starting')
                : (children ?? t('shared.startWorkout'))}
        </Button>
    );
}
