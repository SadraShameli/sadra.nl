'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { Button } from '~/components/ui/button';

export function RetryFailedLoads({
    className,
    onRetry,
}: {
    readonly className?: string;
    readonly onRetry?: () => void;
}) {
    const t = useTranslations('common.actions');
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
            {t('tryAgain')}
        </Button>
    );
}
