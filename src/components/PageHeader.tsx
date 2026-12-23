import { type ComponentProps, type ReactNode, type Ref } from 'react';

import { type AppRoute } from '~/lib/i18n/AppRoute';
import { cn } from '~/lib/utilities';

import { BackLink } from './BackLink';

export interface PageHeaderBackLink {
    readonly href: AppRoute;
    readonly label: string;
}

export function PageHeader({
    actions,
    backLink,
    className,
    eyebrow,
    lead,
    meta,
    tabs,
    title,
    titleReference,
}: {
    readonly actions?: ReactNode;
    readonly backLink?: PageHeaderBackLink;
    readonly className?: string;
    readonly eyebrow?: string;
    readonly lead?: ReactNode;
    readonly meta?: ReactNode;
    readonly tabs?: ReactNode;
    readonly title: ReactNode;
    readonly titleReference?: Ref<HTMLHeadingElement>;
}) {
    return (
        <header
            className={cn(
                'app-tool__header',
                'mb-10 flex flex-wrap items-end justify-between gap-6',
                className,
            )}
        >
            <div className="flex max-w-2xl flex-col gap-4">
                {backLink !== undefined && <BackLink {...backLink} />}
                {eyebrow !== undefined && (
                    <div className="type-eyebrow text-camel">{eyebrow}</div>
                )}
                <PageTitle
                    ref={titleReference}
                    tabIndex={titleReference === undefined ? undefined : -1}
                >
                    {title}
                </PageTitle>
                {lead === undefined ? null : (
                    <ToolPageLead>{lead}</ToolPageLead>
                )}
                {meta === undefined ? null : (
                    <div className="flex flex-wrap items-center gap-2">
                        {meta}
                    </div>
                )}
            </div>
            {actions === undefined ? null : (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                </div>
            )}
            {tabs === undefined ? null : (
                <div className="min-w-0 basis-full">{tabs}</div>
            )}
        </header>
    );
}

function PageTitle({
    children,
    className,
    ...properties
}: ComponentProps<'h1'>) {
    return (
        <h1
            className={cn(
                'm-0 type-display-page text-balance text-ink outline-none',
                className,
            )}
            {...properties}
        >
            {children}
        </h1>
    );
}

function ToolPageLead({ children }: { readonly children: ReactNode }) {
    return (
        <p className="m-0 max-w-measure type-small text-ink-muted">
            {children}
        </p>
    );
}
