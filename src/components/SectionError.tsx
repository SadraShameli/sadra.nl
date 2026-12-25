'use client';

import * as Sentry from '@sentry/nextjs';
import { TriangleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ComponentType, useEffect, useState } from 'react';

import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { DashboardPage } from '~/components/dashboard';
import { PowerSwitch } from '~/components/objects';
import { StatusCode, StatusScreen } from '~/components/StatusScreen';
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

interface DashboardErrorProperties extends SectionErrorProperties {
    readonly lead: string;
    readonly title: string;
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
    const title = t('panelTitle', { section });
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
            return (
                <DashboardError
                    error={error}
                    lead={notice.lead}
                    retry={retry}
                    title={title}
                />
            );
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
                    title={title}
                />
            );
        }
    }
}

function DashboardError({
    error,
    lead,
    retry,
    title,
}: DashboardErrorProperties) {
    const t = useTranslations('common.actions');
    useReportedError(error);

    return (
        <DashboardPage description={lead} title={title}>
            <PageCrumb name={title} />
            <Button onClick={retry} type="button" variant="outline">
                {t('tryAgain')}
            </Button>
        </DashboardPage>
    );
}

function PanelError({ error, lead, retry, title }: DashboardErrorProperties) {
    const t = useTranslations('common.actions');
    useReportedError(error);

    return (
        <Alert variant="destructive">
            <TriangleAlert aria-hidden className="size-4" />
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>
                <p>{lead}</p>
            </AlertDescription>
            <Button
                className="mt-3 ml-7"
                onClick={retry}
                size="sm"
                type="button"
                variant="outline"
            >
                {t('tryAgain')}
            </Button>
        </Alert>
    );
}

function usePoweredRetry({ error, retry }: SectionErrorProperties) {
    const [isPowered, setIsPowered] = useState(false);

    useReportedError(error);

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

function useReportedError(error: Error): void {
    useEffect(() => {
        Sentry.captureException(error);
    }, [error]);
}
