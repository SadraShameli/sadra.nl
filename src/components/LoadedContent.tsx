'use client';

import { TriangleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { cn } from '~/lib/utilities';

export interface LoadedQuery {
    readonly data: unknown;
    readonly isError: boolean;
    refetch(): Promise<unknown>;
}

interface LoadNoticeProperties {
    readonly className?: string;
    readonly noun: string;
    readonly query: LoadedQuery;
}

export function LoadedContent({
    children,
    noun,
    query,
}: LoadNoticeProperties & { readonly children: ReactNode }) {
    const hasData = query.data !== undefined;
    return (
        <>
            <LoadNotice
                className={hasData ? 'mb-3' : undefined}
                noun={noun}
                query={query}
            />
            {(hasData || !query.isError) && children}
        </>
    );
}

export function LoadErrorNotice({
    className,
    isRefresh = false,
    noun,
    onRetry,
}: {
    readonly className?: string;
    readonly isRefresh?: boolean;
    readonly noun: string;
    readonly onRetry: () => void;
}) {
    const t = useTranslations('common');
    return (
        <Alert
            className={cn(
                'py-3 [&>svg]:top-1/2 [&>svg]:size-4 [&>svg]:-translate-y-1/2',
                className,
            )}
            variant="destructive"
        >
            <TriangleAlert aria-hidden />
            <AlertDescription className="flex translate-y-0! flex-wrap items-center justify-between gap-3">
                <span>
                    {t(
                        isRefresh
                            ? 'loadNotice.refreshFailed'
                            : 'loadNotice.loadFailed',
                        { noun },
                    )}
                </span>
                <Button
                    onClick={onRetry}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    {t('actions.tryAgain')}
                </Button>
            </AlertDescription>
        </Alert>
    );
}

export function LoadNotice({ className, noun, query }: LoadNoticeProperties) {
    return query.isError ? (
        <LoadErrorNotice
            className={className}
            isRefresh={query.data !== undefined}
            noun={noun}
            onRetry={() => void query.refetch()}
        />
    ) : null;
}
