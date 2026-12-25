import type { ReactNode } from 'react';

import { useTranslations } from 'next-intl';

import { ToolPanel } from '~/components/ToolPanel';
import { cn } from '~/lib/utilities';

const TEASER_HEADING_ID = 'hub-accounts-teaser';

export function TeaserFrame({
    action,
    children,
    contentClassName,
}: {
    readonly action?: ReactNode;
    readonly children: ReactNode;
    readonly contentClassName?: string;
}) {
    const t = useTranslations('propToolPages.hub.accounts');
    return (
        <section aria-labelledby={TEASER_HEADING_ID}>
            <ToolPanel
                actions={action}
                className={cn('app-prop-calculator__accounts-teaser')}
                contentClassName={cn(
                    'min-h-64 gap-4 md:min-h-18.75',
                    contentClassName,
                )}
                title={t('title')}
                titleId={TEASER_HEADING_ID}
            >
                {children}
            </ToolPanel>
        </section>
    );
}
