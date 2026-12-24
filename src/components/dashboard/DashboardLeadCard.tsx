import { type LucideIcon } from 'lucide-react';
import { type ReactNode, useId } from 'react';

import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import {
    Item,
    ItemActions,
    ItemDescription,
    ItemTitle,
} from '~/components/ui/item';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { Link } from '~/lib/i18n/navigation';

import { DashboardRow } from './DashboardRow';

export function DashboardLeadCard({
    action,
    children,
    detail,
    headline,
    href,
    icon: Icon,
    label,
}: {
    readonly action: string;
    readonly children?: ReactNode;
    readonly detail: ReactNode;
    readonly headline: string;
    readonly href: AppRoute;
    readonly icon: LucideIcon;
    readonly label: string;
}) {
    const labelId = useId();
    return (
        <Card
            aria-labelledby={labelId}
            className="gap-0 self-start rounded-lg border-line bg-surface py-0"
            role="region"
        >
            <Item className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2.5 gap-y-0 border-0 md:px-5 md:pt-4.5">
                <ItemTitle className="type-dashboard-detail!" id={labelId}>
                    <Icon aria-hidden className="size-4 text-ink-muted" />
                    {label}
                </ItemTitle>
                <h2 className="col-span-full m-0 mt-2.5 mb-0.5 font-serif text-3xl/9 font-normal tracking-tight text-ink md:col-span-1 md:col-start-1">
                    {headline}
                </h2>
                <ItemDescription className="col-span-full line-clamp-none flex min-w-0 flex-wrap gap-x-3 gap-y-0.5 type-dashboard-detail! md:col-span-1 md:col-start-1 [&>a]:no-underline">
                    {detail}
                </ItemDescription>
                <ItemActions className="col-start-2 row-start-1 md:row-end-4">
                    <Button
                        asChild
                        className="shadow-none"
                        size="sm"
                        variant="outline"
                    >
                        <Link href={href}>{action}</Link>
                    </Button>
                </ItemActions>
            </Item>
            {children !== undefined && (
                <CardContent className="px-0">{children}</CardContent>
            )}
        </Card>
    );
}

export function DashboardLeadRow({
    detail,
    end,
    href,
    title,
}: {
    readonly detail: ReactNode;
    readonly end?: ReactNode;
    readonly href: AppRoute;
    readonly title: ReactNode;
}) {
    return (
        <DashboardRow
            className="mx-0 rounded-none px-4 before:inset-x-0 last:rounded-b-lg focus-visible:ring-inset md:px-5"
            detail={detail}
            end={end}
            href={href}
            title={title}
        />
    );
}
