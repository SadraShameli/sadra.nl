import { useTranslations } from 'next-intl';
import { type ReactNode, Suspense } from 'react';

import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';

import { AccountingDataSkeleton } from './AccountingDataSkeleton';
import {
    type AccountingSection,
    accountingSectionPage,
} from './AccountingSection';

export function AccountingPageFrame({
    actions,
    children,
    className,
    compact = false,
    section,
}: {
    readonly actions?: ReactNode;
    readonly children: ReactNode;
    readonly className: string;
    readonly compact?: boolean;
    readonly section: AccountingSection;
}) {
    const t = useTranslations('navigation');
    const leadOf = useTranslations('accounting.labels.leads');
    const page = accountingSectionPage(section);
    return (
        <PageTransition>
            <div className={className}>
                <PageHeader
                    actions={actions}
                    backLink={
                        page.backLink && {
                            href: page.backLink.href,
                            label: t(page.backLink.labelKey),
                        }
                    }
                    className={compact ? 'mb-4' : undefined}
                    lead={compact ? undefined : leadOf(section)}
                    title={t(page.titleKey)}
                />
                <Suspense fallback={<AccountingDataSkeleton />}>
                    {children}
                </Suspense>
            </div>
        </PageTransition>
    );
}
