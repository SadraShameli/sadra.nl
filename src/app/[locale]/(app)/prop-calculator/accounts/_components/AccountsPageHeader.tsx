import { useTranslations } from 'next-intl';
import { type ReactNode, type Ref } from 'react';

import { SectionPageTabs } from '~/app/[locale]/(app)/_components/SectionPageTabs';
import { PageHeader } from '~/components/PageHeader';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';

import { ACCOUNTS_NAV_ITEMS } from './accountsNavItems';

export function AccountsPageHeader({
    action,
    description,
    title,
    titleReference,
}: {
    readonly action?: ReactNode;
    readonly description?: ReactNode;
    readonly title: string;
    readonly titleReference?: Ref<HTMLHeadingElement>;
}) {
    const t = useTranslations('navigation');
    return (
        <PageHeader
            actions={action}
            eyebrow={siteToolTitle({ t }, ToolTicker.PropCalculator)}
            lead={description}
            tabs={
                <SectionPageTabs
                    items={ACCOUNTS_NAV_ITEMS}
                    label={t('accounts.pages')}
                />
            }
            title={title}
            titleReference={titleReference}
        />
    );
}
