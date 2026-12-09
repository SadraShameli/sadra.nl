'use client';

import * as Sentry from '@sentry/nextjs';
import { RotateCcw, TriangleAlert } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';

import { StatusCode, StatusScreen } from '~/components/StatusScreen';
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';

export enum SectionErrorScope {
    Page = 'page',
    Panel = 'panel',
}

const SCOPE_TEXT: Readonly<Record<SectionErrorScope, string>> = {
    [SectionErrorScope.Page]: 'this page',
    [SectionErrorScope.Panel]: 'this section',
};

export interface SectionErrorProperties {
    readonly error: Error & { digest?: string };
    readonly retry: () => void;
}

interface ErrorNoticeProperties extends SectionErrorProperties {
    readonly lead: ReactNode;
    readonly title: ReactNode;
}

export function ErrorScreen({
    error,
    lead,
    retry,
    title,
}: ErrorNoticeProperties) {
    useErrorReport(error);

    return (
        <StatusScreen
            code={StatusCode.ServerError}
            lead={lead}
            retry={retry}
            title={title}
        />
    );
}

export function SectionError({
    error,
    retry,
    scope = SectionErrorScope.Page,
    section,
}: SectionErrorProperties & {
    readonly scope?: SectionErrorScope;
    readonly section: string;
}) {
    const notice: ErrorNoticeProperties = {
        error,
        lead: `Something went wrong while loading ${SCOPE_TEXT[scope]}. Your data is safe. Try again, and if it keeps happening, reload the page or come back in a few minutes.`,
        retry,
        title: `${section} could not load`,
    };
    switch (scope) {
        case SectionErrorScope.Page: {
            return <ErrorScreen {...notice} />;
        }
        case SectionErrorScope.Panel: {
            return <PanelError {...notice} />;
        }
    }
}

function PanelError({ error, lead, retry, title }: ErrorNoticeProperties) {
    useErrorReport(error);

    return (
        <Alert variant="destructive">
            <TriangleAlert />
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>
                <p>{lead}</p>
                <div className="mt-4">
                    <RetryButton retry={retry} />
                </div>
            </AlertDescription>
        </Alert>
    );
}

function RetryButton({ retry }: Pick<SectionErrorProperties, 'retry'>) {
    return (
        <Button onClick={retry} type="button" variant="outline">
            <RotateCcw />
            Try again
        </Button>
    );
}

function useErrorReport(error: SectionErrorProperties['error']): void {
    useEffect(() => {
        Sentry.captureException(error);
    }, [error]);
}
