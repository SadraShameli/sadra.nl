'use client';

import * as Sentry from '@sentry/nextjs';
import { useTranslations } from 'next-intl';
import { type ComponentType, useEffect, useState } from 'react';

import { PowerSwitch } from '~/components/objects';
import {
    StatusCard,
    StatusCode,
    StatusScreen,
} from '~/components/StatusScreen';
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { type EmphasisHeading } from '~/lib/site/content';

const POWERED_MS = 1400;

export enum SectionErrorScope {
    Dashboard = 'dashboard',
    Page = 'page',
    Panel = 'panel',
}

export interface SectionErrorProperties {
    readonly error: Error & { digest?: string };
    readonly retry: () => void;
}

interface ErrorNoticeProperties extends SectionErrorProperties {
    readonly heading: EmphasisHeading;
    readonly lead: string;
}

export function ErrorScreen({
    error,
    heading,
    lead,
    object: PoweredObject,
    retry,
}: ErrorNoticeProperties & {
    readonly object: ComponentType<{ readonly isPowered: boolean }>;
}) {
    const { isPowered, start } = usePoweredRetry({ error, retry });

    return (
        <StatusScreen
            code={StatusCode.ServerError}
            heading={heading}
            lead={lead}
            object={<PoweredObject isPowered={isPowered} />}
            retry={start}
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
    const t = useTranslations('common.error');
    const notice: ErrorNoticeProperties = {
        error,
        heading: {
            before: t('sectionHeading.before', { section }),
            emphasis: t('sectionHeading.emphasis'),
        },
        lead: t('sectionLead', { scope }),
        retry,
    };
    switch (scope) {
        case SectionErrorScope.Dashboard: {
            return <DashboardError {...notice} />;
        }
        case SectionErrorScope.Page: {
            return <ErrorScreen {...notice} object={PowerSwitch} />;
        }
        case SectionErrorScope.Panel: {
            return (
                <PanelError
                    error={error}
                    lead={notice.lead}
                    retry={retry}
                    title={t('panelTitle', { section })}
                />
            );
        }
    }
}

function DashboardError({
    error,
    heading,
    lead,
    retry,
}: ErrorNoticeProperties) {
    const { isPowered, start } = usePoweredRetry({ error, retry });

    return (
        <StatusCard
            code={StatusCode.ServerError}
            heading={heading}
            lead={lead}
            object={<PowerSwitch isPowered={isPowered} />}
            retry={start}
        />
    );
}

function PanelError({
    error,
    lead,
    retry,
    title,
}: Omit<ErrorNoticeProperties, 'heading'> & { readonly title: string }) {
    const t = useTranslations('common.actions');
    const { isPowered, start } = usePoweredRetry({ error, retry });

    return (
        <Alert className="panel-error" variant="destructive">
            <PowerSwitch
                className="panel-error__object"
                isPowered={isPowered}
            />
            <div>
                <AlertTitle className="panel-error__title">{title}</AlertTitle>
                <AlertDescription>
                    <p>{lead}</p>
                    <Button
                        className="mt-3"
                        onClick={start}
                        type="button"
                        variant="outline"
                    >
                        {t('tryAgain')}
                    </Button>
                </AlertDescription>
            </div>
        </Alert>
    );
}

function usePoweredRetry({ error, retry }: SectionErrorProperties) {
    const [isPowered, setIsPowered] = useState(false);

    useEffect(() => {
        Sentry.captureException(error);
    }, [error]);

    useEffect(() => {
        if (!isPowered) return;
        const timer = setTimeout(() => setIsPowered(false), POWERED_MS);
        return () => clearTimeout(timer);
    }, [isPowered]);

    const start = () => {
        setIsPowered(true);
        retry();
    };

    return { isPowered, start };
}
