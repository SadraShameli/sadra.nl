import { ArrowUpRight, ChevronRight, type LucideIcon } from 'lucide-react';
import { type Route } from 'next';
import Link from 'next/link';
import { type ReactNode } from 'react';

import { cn } from '~/lib/utilities';

export function DashboardLink({
    children,
    className,
    href,
    icon: Icon,
    isOutside = false,
}: {
    readonly children: ReactNode;
    readonly className?: string;
    readonly href: Route;
    readonly icon?: LucideIcon;
    readonly isOutside?: boolean;
}) {
    const Direction = isOutside ? ArrowUpRight : ChevronRight;
    return (
        <Link
            className={cn(
                'inline-flex items-center gap-1.25 rounded-sm type-dashboard-detail font-medium text-ink-muted transition-colors hover:text-ink focus-camel motion-reduce:transition-none',
                className,
            )}
            href={href}
        >
            {Icon !== undefined && (
                <Icon aria-hidden className="size-3.5 shrink-0" />
            )}
            {children}
            <Direction aria-hidden className="size-3.5 shrink-0" />
        </Link>
    );
}
