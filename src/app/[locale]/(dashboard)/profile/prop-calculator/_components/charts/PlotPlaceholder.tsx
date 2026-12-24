import { CHART_SIZE_CLASS, ChartSize } from '~/components/ChartSkeleton';
import { Skeleton } from '~/components/ui/skeleton';
import { cn } from '~/lib/utilities';

export function PlotPlaceholder({
    size = ChartSize.Standard,
    xAxisLabel,
    yAxisLabel,
}: {
    readonly size?: ChartSize;
    readonly xAxisLabel?: string;
    readonly yAxisLabel?: string;
}) {
    return (
        <div
            aria-busy="true"
            className={cn(
                'flex w-full min-w-0 flex-col gap-2 rounded-md border border-line-faint chart-well p-5 text-xs text-ink-muted',
                CHART_SIZE_CLASS[size],
            )}
            data-slot="chart"
        >
            <div className="flex min-h-0 flex-1 items-stretch gap-2">
                {yAxisLabel !== undefined && (
                    <span className="rotate-180 text-center [writing-mode:vertical-rl]">
                        {yAxisLabel}
                    </span>
                )}
                <Skeleton className="flex-1" />
            </div>
            {xAxisLabel !== undefined && (
                <span className="text-center">{xAxisLabel}</span>
            )}
        </div>
    );
}
