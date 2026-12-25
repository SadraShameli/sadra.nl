import { type ComponentProps } from 'react';

import { CHART_SIZE_CLASS, ChartSize } from '~/components/ChartSkeleton';
import { EmptyState } from '~/components/ui/empty-state';
import { cn } from '~/lib/utilities';

export function ChartEmpty({
    className,
    size = ChartSize.Standard,
    ...properties
}: Omit<ComponentProps<typeof EmptyState>, 'size'> & {
    readonly size?: ChartSize;
}) {
    return (
        <EmptyState
            {...properties}
            className={cn(
                'w-full flex-none',
                CHART_SIZE_CLASS[size],
                className,
            )}
        />
    );
}
