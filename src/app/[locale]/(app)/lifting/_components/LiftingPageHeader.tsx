'use client';

import { useTranslations } from 'next-intl';

import { SectionPageTabs } from '~/app/[locale]/(app)/_components/SectionPageTabs';
import { PageHeader } from '~/components/PageHeader';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';

import { LIFTING_NAV } from './liftingNav';

export function LiftingPageHeader({
    description,
    title,
}: {
    readonly description: string;
    readonly title: string;
}) {
    const t = useTranslations('navigation');
    return (
        <PageHeader
            eyebrow={siteToolTitle({ t }, ToolTicker.Lifting)}
            lead={description}
            tabs={
                <SectionPageTabs
                    items={LIFTING_NAV}
                    label={t('lifting.pages')}
                />
            }
            title={title}
        />
    );
}
