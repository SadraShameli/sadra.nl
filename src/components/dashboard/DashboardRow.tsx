import { ChevronRight, type LucideIcon } from 'lucide-react';
import { type Route } from 'next';
import Link from 'next/link';
import { type ReactNode } from 'react';

import { cn } from '~/lib/utilities';

const ROW_CLASS =
    'group/row relative -mx-2 flex items-center gap-2.5 rounded-sm px-2 text-ink transition-colors before:absolute before:inset-x-2 before:top-0 before:border-t before:border-line-faint hover:bg-surface-high focus-camel motion-reduce:transition-none';

export function DashboardCountRow<THref extends string>({
    count,
    href,
    icon: Icon,
    isQuiet = false,
    title,
}: {
    readonly count: ReactNode;
    readonly href: Route<THref>;
    readonly icon?: LucideIcon;
    readonly isQuiet?: boolean;
    readonly title: ReactNode;
}) {
    return (
        <Link className={cn(ROW_CLASS, 'min-h-12 py-2')} href={href}>
            {Icon !== undefined && (
                <Icon aria-hidden className="size-4 shrink-0 text-ink-muted" />
            )}
            <span className="min-w-0 flex-1 truncate">{title}</span>
            <span
                className={cn(
                    'whitespace-nowrap tabular-nums',
                    isQuiet
                        ? 'type-dashboard-detail text-ink-muted'
                        : 'font-semibold',
                )}
            >
                {count}
            </span>
            <ChevronRight aria-hidden className="size-3.75 shrink-0" />
        </Link>
    );
}

export function DashboardRow<THref extends string>({
    className,
    detail,
    end,
    href,
    icon: Icon,
    title,
}: {
    readonly className?: string;
    readonly detail: ReactNode;
    readonly end?: ReactNode;
    readonly href: Route<THref>;
    readonly icon?: LucideIcon;
    readonly title: ReactNode;
}) {
    return (
        <Link
            className={cn(ROW_CLASS, 'min-h-14.25 py-2.25', className)}
            href={href}
        >
            {Icon !== undefined && (
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-high transition-colors group-hover/row:bg-ground motion-reduce:transition-none">
                    <Icon aria-hidden className="size-4" />
                </span>
            )}
            <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{title}</span>
                <span className="block truncate type-dashboard-detail text-ink-muted">
                    {detail}
                </span>
            </span>
            {end !== undefined && (
                <span className="type-dashboard-detail whitespace-nowrap text-ink-muted tabular-nums">
                    {end}
                </span>
            )}
            <ChevronRight aria-hidden className="size-3.75 shrink-0" />
        </Link>
    );
}
