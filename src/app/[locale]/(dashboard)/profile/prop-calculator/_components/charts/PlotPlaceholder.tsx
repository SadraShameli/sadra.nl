import { type ComponentProps } from 'react';

import { ChartPlaceholderFrame } from '~/components/ui/chart';
import { Skeleton } from '~/components/ui/skeleton';

export function PlotPlaceholder(
    properties: Omit<ComponentProps<typeof ChartPlaceholderFrame>, 'children'>,
) {
    return (
        <ChartPlaceholderFrame {...properties}>
            <Skeleton className="flex-1" />
        </ChartPlaceholderFrame>
    );
}
