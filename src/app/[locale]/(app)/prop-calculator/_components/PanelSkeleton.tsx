import { useTranslations } from 'next-intl';

import { Skeleton } from '~/components/ui/skeleton';
import { cn } from '~/lib/utilities';

export enum PanelSkeletonSize {
    Aside = 'aside',
    Bar = 'bar',
    Panel = 'panel',
}

const HEIGHT_CLASS: Readonly<Record<PanelSkeletonSize, string>> = {
    [PanelSkeletonSize.Aside]: 'min-h-96',
    [PanelSkeletonSize.Bar]: 'h-40',
    [PanelSkeletonSize.Panel]: 'h-96',
};

interface PanelSkeletonProperties {
    size?: PanelSkeletonSize;
}

export function PanelSkeleton({
    size = PanelSkeletonSize.Panel,
}: PanelSkeletonProperties) {
    const t = useTranslations('common.status');
    return (
        <Skeleton
            aria-busy="true"
            aria-label={t('loadingPanel')}
            className={cn(HEIGHT_CLASS[size], 'w-full rounded-xl')}
            role="status"
        />
    );
}
