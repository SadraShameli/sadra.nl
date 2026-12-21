'use client';

import { type ComponentProps, lazy } from 'react';

import ReadingSkeleton from '~/app/(app)/_components/Reading/ReadingSkeleton';
import { NearViewport } from '~/components/NearViewport';
import { Skeleton } from '~/components/ui/skeleton';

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
        <NearViewport
            fallback={
                <Skeleton aria-busy="true" className="min-h-96 rounded-xl" />
            }
        >
            <Recordings {...properties} />
        </NearViewport>
    );
}
