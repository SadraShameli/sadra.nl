'use client';

import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { useActiveCredentials } from '~/app/[locale]/(dashboard)/profile/accounting/_components/useActiveCredentials';
import { Button } from '~/components/ui/button';
import { Spinner } from '~/components/ui/spinner';
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

export function RefreshAccountingButton() {
    const { accounting, isError, isLoading } = useActiveCredentials();
    const isMissing = !isLoading && !isError && accounting === undefined;
    return (
        <div className={cn(isMissing && 'invisible')} inert={isMissing}>
            <RefreshButton isDisabled={isLoading} />
        </div>
    );
}

function RefreshButton({ isDisabled }: { readonly isDisabled: boolean }) {
    const t = useTranslations('accounting.visualizations.dashboard');
    const queryClient = useQueryClient();
    const filter = useTRPC().accounting.visualizations.pathFilter();
    const isRefreshing = useIsFetching(filter) > 0;
    return (
        <Button
            aria-busy={isRefreshing}
            disabled={isDisabled || isRefreshing}
            onClick={() => void queryClient.invalidateQueries(filter)}
            type="button"
            variant="outline"
        >
            {isRefreshing ? <Spinner /> : <RefreshCw aria-hidden />}
            {t('refresh')}
        </Button>
    );
}
