import { type ReactNode, type Ref } from 'react';

import { type AppRoute } from '~/lib/i18n/AppRoute';
import { cn } from '~/lib/utilities';

import { BackLink } from './BackLink';
import { PageTitle } from './PageTitle';

export interface PageHeaderBackLink {
    readonly href: AppRoute;
    readonly label: ReactNode;
}

export interface PageHeaderProperties {
    readonly actions?: ReactNode;
    readonly actionsReference?: Ref<HTMLDivElement>;
    readonly areActionsBesideTitle?: boolean;
    readonly backLink?: PageHeaderBackLink;
    readonly className?: string;
    readonly lead?: ReactNode;
    readonly meta?: ReactNode;
    readonly tabs?: ReactNode;
    readonly title: ReactNode;
    readonly titleReference?: Ref<HTMLHeadingElement>;
}

export function PageHeader({
    actions,
    actionsReference,
    areActionsBesideTitle = false,
    backLink,
    className,
    lead,
    meta,
    tabs,
    title,
    titleReference,
}: PageHeaderProperties) {
    const hasActions = actions !== undefined || actionsReference !== undefined;
    return (
        <header
            className={cn(
                'app-tool__header',
                'mb-6 grid min-w-0 grid-cols-1 md:grid-cols-[minmax(0,1fr)_fit-content(60%)] md:gap-x-6',
                'md:[grid-template-areas:"back_back"_"title_actions"_"lead_lead"_"meta_meta"_"tabs_tabs"]',
                areActionsBesideTitle &&
                    'max-md:[&>:not(h1,[data-slot=page-actions])]:col-span-2 max-md:grid-cols-[minmax(min-content,1fr)_fit-content(60%)] max-md:gap-x-4',
                className,
            )}
        >
            {backLink !== undefined && (
                <div className="mb-2 md:[grid-area:back]">
                    <BackLink {...backLink} />
                </div>
            )}
            <PageTitle
                className="m-0 min-w-0 py-0.5 type-dashboard-title text-balance wrap-break-word text-ink outline-none md:[grid-area:title]"
                ref={titleReference}
                tabIndex={titleReference === undefined ? undefined : -1}
            >
                {title}
            </PageTitle>
            {lead !== undefined && lead !== null && (
                <p className="m-0 mt-0.5 text-sm/normal text-balance text-ink-muted md:[grid-area:lead]">
                    {lead}
                </p>
            )}
            {meta !== undefined && (
                <div className="mt-3 flex flex-wrap items-center gap-2 md:[grid-area:meta]">
                    {meta}
                </div>
            )}
            {hasActions && (
                <div
                    className={cn(
                        'flex flex-wrap items-center gap-2 empty:hidden md:justify-end md:self-start md:[grid-area:actions]',
                        areActionsBesideTitle
                            ? 'max-md:-my-1 min-w-0 justify-end max-md:col-start-2 max-md:row-start-1 *:min-w-0 *:shrink'
                            : 'mt-3 md:mt-0',
                    )}
                    data-slot="page-actions"
                    ref={actionsReference}
                >
                    {actions}
                </div>
            )}
            {tabs !== undefined && (
                <div className="mt-4 min-w-0 md:[grid-area:tabs]">{tabs}</div>
            )}
        </header>
    );
}
