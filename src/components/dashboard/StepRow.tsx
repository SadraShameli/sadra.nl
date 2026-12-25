import { type ReactNode } from 'react';

import { cn } from '~/lib/utilities';

export function StepList({
    children,
    className,
}: {
    readonly children: ReactNode;
    readonly className?: string;
}) {
    return (
        <ul
            className={cn(
                'm-0 list-none divide-y divide-line p-0 md:rounded-lg md:border md:border-line',
                className,
            )}
        >
            {children}
        </ul>
    );
}

export function StepRow({
    action,
    children,
    detail,
    icon,
    title,
}: {
    readonly action?: ReactNode;
    readonly children?: ReactNode;
    readonly detail?: ReactNode;
    readonly icon: ReactNode;
    readonly title: ReactNode;
}) {
    return (
        <li
            className="flex flex-col gap-3 py-3 first:max-md:pt-0 last:max-md:pb-0 md:px-3"
            data-slot="step-row"
        >
            <div className="grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3 gap-y-2 md:grid-cols-[1rem_minmax(0,1fr)_auto]">
                <span className="mt-0.5 [&_svg]:size-4">{icon}</span>
                <div className="flex min-w-0 flex-col gap-1">
                    <p className="m-0 text-sm font-medium text-ink">{title}</p>
                    {detail !== undefined && (
                        <div className="text-xs text-pretty text-ink-muted">
                            {detail}
                        </div>
                    )}
                </div>
                {action !== undefined && (
                    <div className="max-md:col-start-2">{action}</div>
                )}
            </div>
            {children}
        </li>
    );
}
