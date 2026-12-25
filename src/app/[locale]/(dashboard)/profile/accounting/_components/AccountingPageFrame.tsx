import { useTranslations } from 'next-intl';
import { type ReactNode, Suspense } from 'react';

import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';

import {
    type AccountingSection,
    accountingSectionPage,
} from './AccountingSection';

export function AccountingPageFrame({
    actions,
    children,
    className,
    pending,
    section,
}: {
    readonly actions?: ReactNode;
    readonly children: ReactNode;
    readonly className: string;
    readonly pending: ReactNode;
    readonly section: AccountingSection;
}) {
    const t = useTranslations('navigation');
    const leadOf = useTranslations('accounting.labels.leads');
    return (
        <PageTransition>
            <div className={className}>
                <PageHeader
                    actions={actions}
                    lead={leadOf(section)}
                    title={t(accountingSectionPage(section).titleKey)}
                />
                <Suspense fallback={<PendingPage>{pending}</PendingPage>}>
                    {children}
                </Suspense>
            </div>
        </PageTransition>
    );
}
