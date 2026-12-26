import { useTranslations } from 'next-intl';

import { BlockableLink } from '~/components/NavigationBlocker';

import { NAV_ENTRY_ICONS } from './navEntryIcons';
import { ProjectSiteLink } from './ProjectSiteLink';
import { type NavEntry } from './siteNavigation';

export function NavMenuLinkRow({ entry }: { readonly entry: NavEntry }) {
    const t = useTranslations('navigation');
    const Icon = NAV_ENTRY_ICONS[entry.id];
    return (
        <li
            className="relative flex gap-3 rounded-xl px-3.5 py-3 text-ink-nav transition-colors focus-within:bg-surface-high hover:bg-surface-high hover:text-ink"
            data-entry={entry.id}
        >
            <Icon
                aria-hidden
                className="mt-0.5 size-4.5 shrink-0"
                strokeWidth={1.6}
            />
            <div className="min-w-0">
                <BlockableLink
                    className="rounded-sm text-sm font-medium text-ink focus-camel after:absolute after:inset-0"
                    href={entry.href}
                >
                    {t(entry.labelKey)}
                </BlockableLink>
                <p className="mt-1 mb-0 text-sm text-pretty text-ink-muted">
                    {t(entry.descriptionKey)}
                </p>
                {entry.site === undefined ? null : (
                    <ProjectSiteLink
                        className="relative z-1 mt-1.5 text-sm"
                        url={entry.site}
                    />
                )}
            </div>
        </li>
    );
}
