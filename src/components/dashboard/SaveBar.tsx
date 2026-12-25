import { type ReactNode } from 'react';

import { cn } from '~/lib/utilities';

export function SaveBar({
    cancel,
    isInCard = false,
    message,
    note,
    save,
    start,
}: {
    readonly cancel?: ReactNode;
    readonly isInCard?: boolean;
    readonly message?: ReactNode;
    readonly note?: ReactNode;
    readonly save: ReactNode;
    readonly start?: ReactNode;
}) {
    const hasMessage = Boolean(message);
    return (
        <div
            className={cn(
                'flex flex-wrap items-center gap-2 print:hidden',
                !isInCard &&
                    'app-dashboard__save-bar sticky bottom-0 z-10 -mx-4 border-t border-line bg-ground px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:-mx-6 lg:px-6',
            )}
            data-slot={isInCard ? undefined : 'save-bar'}
        >
            {start}
            <p
                className={cn(
                    'm-0 min-w-0 flex-1 type-dashboard-detail text-ink-muted',
                    hasMessage &&
                        Boolean(cancel ?? start) &&
                        'max-md:order-first max-md:basis-full',
                )}
                role="status"
            >
                {hasMessage ? (
                    message
                ) : (
                    <span className="max-md:sr-only">{note}</span>
                )}
            </p>
            <div className="ml-auto flex items-center gap-2">
                {cancel}
                {save}
            </div>
        </div>
    );
}
