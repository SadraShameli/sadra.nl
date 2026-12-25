import { type PageTab } from '~/components/PageTabs';

interface OpenPageTabsProperties {
    readonly tabs: readonly PageTab<string>[];
}

export function PageTabs({ tabs }: OpenPageTabsProperties) {
    return tabs.map(({ content, label, value }) => (
        <div aria-label={label} data-tab={value} key={value} role="tabpanel">
            {content}
        </div>
    ));
}

export function PendingUrlPageTabs({ tabs }: OpenPageTabsProperties) {
    return <PageTabs tabs={tabs} />;
}

export function UrlPageTabs({ tabs }: OpenPageTabsProperties) {
    return <PageTabs tabs={tabs} />;
}
