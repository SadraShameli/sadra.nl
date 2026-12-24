import { useTranslations } from 'next-intl';
import { type ReactNode, Suspense } from 'react';

import { SectionPageTabs } from '~/app/[locale]/(app)/_components/SectionPageTabs';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { cn } from '~/lib/utilities';

import { AccountingDataSkeleton } from './AccountingDataSkeleton';
import {
    ACCOUNTING_NAV,
    ACCOUNTING_TITLE_KEY,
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
    const isSectionPage = page.backLink === undefined;
    return (
        <PageTransition>
            <main
                className={cn(
                    className,
                    'container pb-24',
                    compact ? 'pt-6 lg:pt-10' : 'pt-spacing',
                )}
            >
                <PageHeader
                    actions={actions}
                    backLink={
                        page.backLink && {
                            href: page.backLink.href,
                            label: t(page.backLink.labelKey),
                        }
                    }
                    className={compact ? 'mb-4' : undefined}
                    eyebrow={
                        isSectionPage && !compact
                            ? t(ACCOUNTING_TITLE_KEY)
                            : undefined
                    }
                    lead={compact ? undefined : leadOf(section)}
                    tabs={
                        isSectionPage ? (
                            <SectionPageTabs
                                items={ACCOUNTING_NAV}
                                label={t('accounting.pages')}
                            />
                        ) : undefined
                    }
                    title={t(page.titleKey)}
                />
                <Suspense fallback={<AccountingDataSkeleton />}>
                    {children}
                </Suspense>
            </main>
        </PageTransition>
    );
}
