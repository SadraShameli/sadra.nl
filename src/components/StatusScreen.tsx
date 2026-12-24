import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { ObjectCard, ObjectCardSize } from '~/components/ObjectCard';
import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
import { type EmphasisHeading } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';

export enum StatusCode {
    NotFound = 404,
    ServerError = 500,
}

interface StatusCardProperties {
    readonly code: StatusCode;
    readonly heading: EmphasisHeading;
    readonly lead: string;
    readonly object: ReactNode;
    readonly retry?: () => void;
}

export function StatusCard({
    code,
    heading,
    lead,
    object,
    retry,
}: StatusCardProperties) {
    const t = useTranslations('common');
    return (
        <ObjectCard
            eyebrow={t('error.code', { code: String(code) })}
            heading={heading}
            lead={lead}
            object={object}
            size={ObjectCardSize.Stage}
        >
            <div className="object-card__actions object-card__rise">
                {retry === undefined ? null : (
                    <Button onClick={retry} type="button">
                        {t('actions.tryAgain')}
                    </Button>
                )}
                <Button
                    asChild
                    variant={retry === undefined ? 'default' : 'outline'}
                >
                    <Link href={routes.home}>{t('actions.backToHome')}</Link>
                </Button>
            </div>
        </ObjectCard>
    );
}

export function StatusScreen(properties: StatusCardProperties) {
    return (
        <main className="app-status-screen flex min-h-[calc(100svh-var(--app-header-height,0px))] flex-1 items-center justify-center px-4 py-16">
            <StatusCard {...properties} />
        </main>
    );
}
