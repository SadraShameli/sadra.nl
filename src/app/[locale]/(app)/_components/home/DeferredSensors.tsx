'use client';

import { type ComponentProps, lazy } from 'react';

import ReadingSkeleton from '~/app/[locale]/(app)/_components/Reading/ReadingSkeleton';
import { RecordingSkeleton } from '~/app/[locale]/(app)/_components/Recording/RecordingSkeleton';
import { NearViewport } from '~/components/NearViewport';

const Readings = lazy(
    () => import('~/app/[locale]/(app)/_components/Reading/Reading'),
);
const Recordings = lazy(
    () => import('~/app/[locale]/(app)/_components/Recording/Recording'),
);

const EARLY_PX = 6000;

export function DeferredReadings() {
    return (
        <NearViewport early={EARLY_PX} fallback={<ReadingSkeleton />}>
            <Readings />
        </NearViewport>
    );
}

export function DeferredRecordings(
    properties: ComponentProps<typeof Recordings>,
) {
    return (
        <NearViewport early={EARLY_PX} fallback={<RecordingSkeleton />}>
            <Recordings {...properties} />
        </NearViewport>
    );
}
