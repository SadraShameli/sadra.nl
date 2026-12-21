import { ArrowUpRight, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode } from 'react';

import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '~/components/ui/empty';
import { siteTools } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';

export enum StatusCode {
    NotFound = 404,
    ServerError = 500,
}

const QUICK_LINKS = [
    { href: routes.home, label: 'Home' },
    ...siteTools.map((tool) => ({ href: tool.href, label: tool.title })),
];

export function StatusScreen({
    code,
    lead,
    retry,
    title,
}: {
    readonly code: StatusCode;
    readonly lead: ReactNode;
    readonly retry?: () => void;
    readonly title: ReactNode;
}) {
    return (
        <main className="app-status-screen flex min-h-[calc(100svh-var(--app-header-height,0px))] flex-1 items-center justify-center px-4 py-16">
            <Card className="w-full max-w-xl px-6 py-12 md:px-10">
                <Empty className="gap-10 p-0 md:p-0">
                    <EmptyHeader className="max-w-md gap-5">
                        <EmptyMedia className="mb-8 text-ink">
                            <span className="type-display-hero">{code}</span>
                        </EmptyMedia>
                        <EmptyTitle>
                            <h1 className="m-0 type-display-title text-balance text-ink">
                                {title}
                            </h1>
                        </EmptyTitle>
                        <EmptyDescription className="max-w-measure type-small text-ink-muted">
                            {lead}
                        </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent className="max-w-md flex-row flex-wrap justify-center">
                        {retry === undefined ? null : (
                            <Button
                                onClick={retry}
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                <RotateCcw aria-hidden />
                                Try again
                            </Button>
                        )}
                        {QUICK_LINKS.map((link) => (
                            <Button
                                asChild
                                className="group"
                                key={link.href}
                                size="sm"
                                variant="outline"
                            >
                                <Link href={link.href}>
                                    {link.label}
                                    <ArrowUpRight
                                        aria-hidden
                                        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                                    />
                                </Link>
                            </Button>
                        ))}
                    </EmptyContent>
                </Empty>
            </Card>
        </main>
    );
}
