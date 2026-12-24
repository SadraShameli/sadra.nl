import { ChevronRight, type LucideIcon } from 'lucide-react';
import { type Route } from 'next';
import Link from 'next/link';
import { type ReactNode } from 'react';

import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemMedia,
    ItemTitle,
} from '~/components/ui/item';
import { cn } from '~/lib/utilities';

const ROW_CLASS =
    'relative -mx-2 flex-nowrap rounded-sm border-0 px-2 text-ink before:absolute before:inset-x-2 before:top-0 before:border-t before:border-line-faint motion-reduce:transition-none [a]:hover:bg-surface-high';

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
        <Item asChild className={cn(ROW_CLASS, 'min-h-12 py-2')} size="sm">
            <Link href={href}>
                {Icon !== undefined && (
                    <ItemMedia>
                        <Icon aria-hidden className="size-4 text-ink-muted" />
                    </ItemMedia>
                )}
                <ItemContent className="min-w-0">
                    <ItemTitle className="block w-full truncate font-normal">
                        {title}
                    </ItemTitle>
                </ItemContent>
                <ItemActions
                    className={cn(
                        'gap-2.5 whitespace-nowrap tabular-nums',
                        isQuiet
                            ? 'type-dashboard-detail text-ink-muted'
                            : 'font-semibold',
                    )}
                >
                    {count}
                    <RowChevron />
                </ItemActions>
            </Link>
        </Item>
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
        <Item
            asChild
            className={cn(ROW_CLASS, 'min-h-14.25 py-2.25', className)}
            size="sm"
        >
            <Link href={href}>
                {Icon !== undefined && (
                    <ItemMedia
                        className="translate-y-0! self-center! rounded-full border-0 bg-surface-high transition-colors group-hover/item:bg-ground motion-reduce:transition-none"
                        variant="icon"
                    >
                        <Icon aria-hidden />
                    </ItemMedia>
                )}
                <ItemContent className="min-w-0 gap-0">
                    <ItemTitle className="block w-full truncate leading-5">
                        {title}
                    </ItemTitle>
                    <ItemDescription className="line-clamp-none block truncate type-dashboard-detail! text-nowrap text-ink-muted">
                        {detail}
                    </ItemDescription>
                </ItemContent>
                <ItemActions className="gap-2.5 type-dashboard-detail! whitespace-nowrap text-ink-muted tabular-nums">
                    {end}
                    <RowChevron />
                </ItemActions>
            </Link>
        </Item>
    );
}

function RowChevron() {
    return <ChevronRight aria-hidden className="size-3.75 shrink-0 text-ink" />;
}
