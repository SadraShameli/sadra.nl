import { type ComponentProps } from 'react';

export function RecordingCard(properties: ComponentProps<'div'>) {
    return (
        <div
            className="flex w-full min-w-0 flex-col gap-4 rounded-xl border border-line bg-surface p-5 sm:p-6 lg:max-w-lg lg:**:data-[slot=slider-thumb]:size-4"
            {...properties}
        />
    );
}
