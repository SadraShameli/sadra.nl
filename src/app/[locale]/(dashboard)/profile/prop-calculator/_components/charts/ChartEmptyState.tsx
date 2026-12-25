import { ChartNoAxesColumn } from 'lucide-react';

import { type ChartSize } from '~/components/ChartSkeleton';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';

export function ChartEmptyState({
    size,
    title,
}: {
    readonly size?: ChartSize;
    readonly title: string;
}) {
    return <ChartEmpty icon={ChartNoAxesColumn} size={size} title={title} />;
}
