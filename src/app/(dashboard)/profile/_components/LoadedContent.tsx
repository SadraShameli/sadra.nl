'use client';

import { TriangleAlert } from 'lucide-react';

import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';

export function LoadErrorNotice({
    noun,
    onRetry,
}: {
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
                <span>Could not load {noun}.</span>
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
