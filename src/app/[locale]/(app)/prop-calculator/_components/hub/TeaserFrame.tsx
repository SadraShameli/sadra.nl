import type { ReactNode } from 'react';

import { Wallet } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { ToolPanel } from '~/components/ToolPanel';
import { Skeleton } from '~/components/ui/skeleton';
import { cn } from '~/lib/utilities';

const TEASER_HEADING_ID = 'hub-accounts-teaser';

export function TeaserFrame({
    action,
    children,
}: {
    readonly action?: ReactNode;
    readonly children: ReactNode;
}) {
    const t = useTranslations('propToolPages.hub.accounts');
    return (
        <section aria-labelledby={TEASER_HEADING_ID} className="mt-10">
            <ToolPanel
                actions={action}
                className={cn('app-prop-calculator__accounts-teaser')}
                contentClassName="gap-6"
                title={
                    <span className="flex items-center gap-2">
                        <Wallet aria-hidden className="size-4 text-primary" />
                        {t('title')}
                    </span>
                }
                titleId={TEASER_HEADING_ID}
            >
                {children}
            </ToolPanel>
        </section>
    );
}

export function TeaserSkeleton() {
    return <Skeleton className="mt-10 h-40 w-full" />;
}
