import { type ReactNode } from 'react';

import { Badge } from '~/components/ui/badge';
import { cn } from '~/lib/utilities';

export function DashboardSection({
    actions,
    children,
    className,
    count,
    isDivided = true,
    title,
    titleId,
}: {
    readonly actions?: ReactNode;
    readonly children: ReactNode;
    readonly className?: string;
    readonly count?: number;
    readonly isDivided?: boolean;
    readonly title: ReactNode;
    readonly titleId?: string;
}) {
    return (
        <section
            className={cn(
                'min-w-0',
                isDivided && 'border-t border-line pt-3.5',
                className,
            )}
        >
            <div className="mb-2.5 flex min-h-8 flex-wrap items-center justify-between gap-2">
                <h2
                    className="m-0 flex items-center gap-2.25 type-dashboard-section text-ink"
                    id={titleId}
                >
                    {title}
                    {count !== undefined && (
                        <Badge
                            className="font-sans tabular-nums"
                            variant="secondary"
                        >
                            {count}
                        </Badge>
                    )}
                </h2>
                {actions}
            </div>
            {children}
        </section>
    );
}
