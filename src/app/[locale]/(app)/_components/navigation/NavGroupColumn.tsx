import { useTranslations } from 'next-intl';

import { Link } from '~/lib/i18n/navigation';

import { NavLinkList } from './NavLinkList';
import { type NavGroup } from './siteNavigation';

export function NavGroupColumn({ group }: { readonly group: NavGroup }) {
    const t = useTranslations('navigation');
    return (
        <div className="flex min-w-44 flex-col gap-3">
            {group.href === undefined ? (
                <span className="type-eyebrow text-camel">
                    {t(group.labelKey)}
                </span>
            ) : (
                <Link
                    className="w-fit type-eyebrow text-camel focus-camel transition-colors hover:text-ink"
                    href={group.href}
                >
                    {t(group.labelKey)}
                </Link>
            )}
            {group.links.length === 0 ? null : (
                <NavLinkList links={group.links} />
            )}
        </div>
    );
}
