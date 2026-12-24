'use client';

import { type ComponentProps } from 'react';

import { PageTabs, UrlPageTabs } from '~/components/PageTabs';
import { useIsPagePending } from '~/components/PendingPage';
import { type FirmId } from '~/lib/prop-calculator';

type RulesTabsProperties = ComponentProps<typeof UrlPageTabs<FirmId>>;

export function RulesTabs({
    searchParameter,
    ...properties
}: RulesTabsProperties) {
    return useIsPagePending() ? (
        <PageTabs {...properties} />
    ) : (
        <UrlPageTabs {...properties} searchParameter={searchParameter} />
    );
}
