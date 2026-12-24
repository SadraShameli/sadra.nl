'use client';

import { useQueryClient } from '@tanstack/react-query';

import { Button } from '~/components/ui/button';

export function RetryFailedLoads({
    className,
    onRetry,
}: {
    readonly className?: string;
    readonly onRetry?: () => void;
}) {
    const queryClient = useQueryClient();
    return (
        <Button
            className={className}
            onClick={() => {
                onRetry?.();
                void queryClient.refetchQueries({
                    predicate: (query) => query.state.status === 'error',
                    type: 'active',
                });
            }}
            size="sm"
            type="button"
            variant="outline"
        >
            Try again
        </Button>
    );
}
