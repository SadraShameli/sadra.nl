import { useTranslations } from 'next-intl';

import { BlockableLink } from '~/components/NavigationBlocker';
import {
    Item,
    ItemContent,
    ItemDescription,
    ItemTitle,
} from '~/components/ui/item';

import { ProjectSiteLink } from './ProjectSiteLink';
import { type NavEntry } from './siteNavigation';

export function NavEntryTile({ entry }: { readonly entry: NavEntry }) {
    const t = useTranslations('navigation');
    return (
        <Item
            className="relative items-start rounded-xl border-line bg-surface-raised p-3.5 transition-colors last:odd:col-span-2 hover:border-line-hover"
            data-entry={entry.id}
            variant="outline"
        >
            <ItemContent className="gap-1.5">
                <ItemTitle>
                    <BlockableLink
                        className="font-serif text-base/tight font-normal text-ink focus-camel transition-colors after:absolute after:inset-0 hover:text-camel"
                        href={entry.href}
                    >
                        {t(entry.labelKey)}
                    </BlockableLink>
                </ItemTitle>
                <ItemDescription className="line-clamp-none text-xs text-ink-muted">
                    {t(entry.descriptionKey)}
                </ItemDescription>
                {entry.site === undefined ? null : (
                    <ProjectSiteLink
                        className="relative z-1 min-h-8 text-xs"
                        url={entry.site}
                    />
                )}
            </ItemContent>
        </Item>
    );
}
