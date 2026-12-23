import { useTranslations } from 'next-intl';

import { Link } from '~/lib/i18n/navigation';
import { cn } from '~/lib/utilities';

import { type NavLink } from './siteNavigation';

export function NavLinkList({
    className,
    links,
}: {
    readonly className?: string;
    readonly links: readonly NavLink[];
}) {
    const t = useTranslations('navigation');
    return (
        <ul
            className={cn('m-0 flex list-none flex-col gap-0.5 p-0', className)}
        >
            {links.map((link) => (
                <li key={link.labelKey}>
                    <Link
                        className="-mx-2 block rounded-lg px-2 py-1.5 text-sm text-ink-nav focus-camel transition-colors hover:bg-surface-high hover:text-ink"
                        href={link.href}
                    >
                        {t(link.labelKey)}
                    </Link>
                </li>
            ))}
        </ul>
    );
}
