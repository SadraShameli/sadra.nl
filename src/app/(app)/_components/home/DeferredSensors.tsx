'use client';

import {
    type ComponentProps,
    lazy,
    type ReactNode,
    Suspense,
    useEffect,
    useRef,
    useState,
} from 'react';

import ReadingSkeleton from '~/app/(app)/_components/Reading/ReadingSkeleton';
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

function NearViewport({
    children,
    fallback,
}: {
    readonly children: ReactNode;
    readonly fallback: ReactNode;
}) {
    const container = useRef<HTMLDivElement>(null);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const element = container.current;
        if (!element) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry?.isIntersecting) {
                    return;
                }

                observer.disconnect();
                setReady(true);
            },
            { rootMargin: '800px 0px' },
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    return (
        <div ref={container}>
            {ready ? (
                <Suspense fallback={fallback}>{children}</Suspense>
            ) : (
                fallback
            )}
        </div>
    );
}
