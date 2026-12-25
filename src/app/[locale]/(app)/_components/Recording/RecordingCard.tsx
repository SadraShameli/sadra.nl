import { type ComponentProps } from 'react';

import { cn } from '~/lib/utilities';

export function RecordingCard({
    className,
    ...properties
}: ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'flex w-full min-w-0 flex-col gap-4 rounded-xl border border-line bg-surface p-5 sm:p-6 lg:max-w-lg lg:**:data-[slot=slider-thumb]:size-4',
                className,
            )}
            {...properties}
        />
    );
}
