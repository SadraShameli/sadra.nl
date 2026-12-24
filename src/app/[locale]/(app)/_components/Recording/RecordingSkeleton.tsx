'use client';

import { useTranslations } from 'next-intl';

import { Skeleton } from '~/components/ui/skeleton';

import {
    HEADPHONE_TRACK,
    PINNED_PLAYER,
    RECORDING_GRID,
} from './recordingLayout';

export function RecordingSkeleton() {
    const t = useTranslations('sensorHub.player');
    return (
        <div
            aria-busy="true"
            aria-label={t('loading')}
            className={RECORDING_GRID}
        >
            <div className={HEADPHONE_TRACK} />
            <div className={PINNED_PLAYER}>
                <Skeleton className="h-140 w-full rounded-xl lg:max-w-lg" />
            </div>
        </div>
    );
}
