import { type ReactNode } from 'react';

import { cn } from '~/lib/utilities';

export function SaveBar({
    cancel,
    note,
    save,
    start,
}: {
    readonly cancel?: ReactNode;
    readonly note?: ReactNode;
    readonly save: ReactNode;
    readonly start?: ReactNode;
}) {
    return (
        <div
            className="app-dashboard__save-bar sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-2 border-t border-line bg-ground px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:-mx-6 lg:px-6"
            data-slot="save-bar"
        >
            {start}
            <p
                className={cn(
                    'm-0 min-w-0 flex-1 type-dashboard-detail text-ink-muted',
                    start !== undefined &&
                        'max-md:order-first max-md:basis-full max-md:empty:hidden',
                )}
                role="status"
            >
                {note}
            </p>
            <div className="ml-auto flex items-center gap-2">
                {cancel}
                {save}
            </div>
        </div>
    );
}
