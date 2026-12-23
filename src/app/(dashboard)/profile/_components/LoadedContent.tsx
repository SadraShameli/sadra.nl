'use client';

import { TriangleAlert } from 'lucide-react';
import { type ReactNode } from 'react';

import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';

interface LoadedQuery {
    readonly data: unknown;
    readonly isError: boolean;
    refetch(): Promise<unknown>;
}

export function LoadedContent({
    children,
    noun,
    query,
}: {
    readonly children: ReactNode;
    readonly noun: string;
    readonly query: LoadedQuery;
}) {
    const hasData = query.data !== undefined;
    const onRetry = () => void query.refetch();
    if (!hasData && query.isError)
        return <LoadErrorNotice noun={noun} onRetry={onRetry} />;
    return (
        <>
            {query.isError && (
                <div className="mb-3">
                    <LoadErrorNotice isRefresh noun={noun} onRetry={onRetry} />
                </div>
            )}
            {children}
        </>
    );
}

function LoadErrorNotice({
    isRefresh = false,
    noun,
    onRetry,
}: {
    readonly isRefresh?: boolean;
    readonly noun: string;
    readonly onRetry: () => void;
}) {
    return (
        <Alert
            className="py-3 [&>svg]:top-1/2 [&>svg]:size-4 [&>svg]:-translate-y-1/2"
            variant="destructive"
        >
            <TriangleAlert aria-hidden />
            <AlertDescription className="flex translate-y-0! flex-wrap items-center justify-between gap-3">
                <span>
                    Could not {isRefresh ? 'refresh' : 'load'} {noun}.
                </span>
                <Button
                    onClick={onRetry}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    Try again
                </Button>
            </AlertDescription>
        </Alert>
    );
}
