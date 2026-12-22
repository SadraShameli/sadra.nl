'use client';

import { type ComponentProps, lazy } from 'react';

import ReadingSkeleton from '~/app/(app)/_components/Reading/ReadingSkeleton';
import { RecordingSkeleton } from '~/app/(app)/_components/Recording/RecordingSkeleton';
import { NearViewport } from '~/components/NearViewport';

const Readings = lazy(() => import('~/app/(app)/_components/Reading/Reading'));
const Recordings = lazy(
    () => import('~/app/(app)/_components/Recording/Recording'),
);

export function DeferredReadings() {
    return (
        <NearViewport fallback={<ReadingSkeleton />}>
            <Readings />
        </NearViewport>
    );
}

export function DeferredRecordings(
    properties: ComponentProps<typeof Recordings>,
) {
    return (
        <NearViewport fallback={<RecordingSkeleton />}>
            <Recordings {...properties} />
        </NearViewport>
    );
}
