import { type ReactNode } from 'react';

export function AccountMenuRow({
    children,
    label,
    labelId,
}: {
    readonly children: ReactNode;
    readonly label: string;
    readonly labelId?: string;
}) {
    return (
        <div className="flex min-h-11 items-center justify-between gap-3 pr-1.5 pl-3.5 text-sm font-medium text-ink-nav">
            <span id={labelId}>{label}</span>
            {children}
        </div>
    );
}
