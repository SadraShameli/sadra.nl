import { ChevronRight } from 'lucide-react';
import { type ReactNode } from 'react';

import { ToolPanel } from '~/components/ToolPanel';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { Link } from '~/lib/i18n/navigation';

export function OverviewPanel({
    actions,
    children,
    description,
    href,
    title,
}: {
    readonly actions?: ReactNode;
    readonly children: ReactNode;
    readonly description?: ReactNode;
    readonly href?: AppRoute;
    readonly title: string;
}) {
    return (
        <ToolPanel
            actions={actions}
            contentClassName="gap-0"
            description={description}
            title={
                href === undefined ? (
                    title
                ) : (
                    <Link
                        className="group/title relative inline-flex items-center gap-1 rounded-sm focus-camel max-md:before:absolute max-md:before:-inset-x-1 max-md:before:-inset-y-2"
                        href={href}
                    >
                        {title}
                        <ChevronRight
                            aria-hidden
                            className="size-4 text-ink-muted transition-transform group-hover/title:translate-x-0.5 motion-reduce:transition-none"
                        />
                    </Link>
                )
            }
        >
            {children}
        </ToolPanel>
    );
}
