import { Skeleton } from '~/components/ui/skeleton';
import { cn } from '~/lib/utilities';

export enum ChartSize {
    Compact = 'compact',
    Standard = 'standard',
    Tall = 'tall',
}

export const CHART_SIZE_CLASS: Readonly<Record<ChartSize, string>> = {
    [ChartSize.Compact]: 'h-56',
    [ChartSize.Standard]: 'h-64 lg:h-80',
    [ChartSize.Tall]: 'h-80 lg:h-96',
};

export function ChartSkeleton({
    size = ChartSize.Standard,
}: {
    readonly size?: ChartSize;
}) {
    return (
        <Skeleton className={cn('w-full rounded-md', CHART_SIZE_CLASS[size])} />
    );
}
