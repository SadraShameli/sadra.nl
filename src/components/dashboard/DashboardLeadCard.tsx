import { type LucideIcon } from 'lucide-react';
import { type Route } from 'next';
import Link from 'next/link';
import { type ReactNode, useId } from 'react';

import { Button } from '~/components/ui/button';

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
    readonly href: Route;
    readonly icon: LucideIcon;
    readonly label: string;
}) {
    const labelId = useId();
    return (
        <section
            aria-labelledby={labelId}
            className="self-start rounded-lg border border-line bg-surface"
        >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 p-4 md:px-5 md:pt-4.5">
                <span
                    className="flex items-center gap-2 type-dashboard-detail font-medium"
                    id={labelId}
                >
                    <Icon aria-hidden className="size-4 text-ink-muted" />
                    {label}
                </span>
                <h2 className="col-span-full m-0 mt-2.5 mb-0.5 font-serif text-3xl/9 font-medium tracking-tight text-ink md:col-span-1 md:col-start-1">
                    {headline}
                </h2>
                <div className="col-span-full flex min-w-0 flex-wrap gap-x-3 gap-y-0.5 type-dashboard-detail text-ink-muted md:col-span-1 md:col-start-1">
                    {detail}
                </div>
                <Button
                    asChild
                    className="col-start-2 row-start-1 shadow-none md:row-end-4"
                    size="sm"
                    variant="outline"
                >
                    <Link href={href}>{action}</Link>
                </Button>
            </div>
            {children}
        </section>
    );
}

export function DashboardLeadRow<THref extends string>({
    detail,
    end,
    href,
    title,
}: {
    readonly detail: ReactNode;
    readonly end?: ReactNode;
    readonly href: Route<THref>;
    readonly title: ReactNode;
}) {
    return (
        <DashboardRow
            className="mx-0 rounded-none px-4 before:inset-x-0 last:rounded-b-lg focus-visible:-outline-offset-2! md:px-5"
            detail={detail}
            end={end}
            href={href}
            title={title}
        />
    );
}
