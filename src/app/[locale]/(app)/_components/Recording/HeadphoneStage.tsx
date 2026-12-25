'use client';

import Image from 'next/image';
import { type ReactNode, useRef } from 'react';

import {
    drawnInBackground,
    StageStatus,
    useStage,
} from '~/app/[locale]/(app)/_components/home/stage/useStage';
import { useStageProgress } from '~/app/[locale]/(app)/_components/home/stage/useStageProgress';
import HeadphonesDarkImage from '~/assets/images/headphones-dark.webp';
import HeadphonesLightImage from '~/assets/images/headphones-light.webp';
import { AutoplayVideo } from '~/components/AutoplayVideo';
import { type LoopingVideo } from '~/lib/site/content';
import { StageKind } from '~/lib/site/stage/StageRecipe';
import { cn } from '~/lib/utilities';

import {
    HEADPHONE_TRACK,
    PINNED_PLAYER,
    RECORDING_GRID,
} from './recordingLayout';

const RESTING_AT = 0.5;
const STARTS_AT = 0.6;

const loadHeadphone = drawnInBackground(() => ({
    fonts: [],
    kind: StageKind.Headphone,
}));

export function HeadphoneStage({
    children,
    video,
}: {
    readonly children: ReactNode;
    readonly video: LoopingVideo;
}) {
    const track = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const { exact, isStill } = useStageProgress(track, RESTING_AT, STARTS_AT);
    const { canvasKey, status } = useStage(canvas, loadHeadphone, exact);
    const hasStage = isStill || status !== StageStatus.Unavailable;

    return (
        <div
            className={cn(
                'app-recording',
                RECORDING_GRID,
                !hasStage && 'gap-4 lg:grid-cols-[32rem_1fr]',
            )}
        >
            <div
                className={cn(
                    'relative min-w-0',
                    hasStage
                        ? ['pointer-events-none', HEADPHONE_TRACK]
                        : 'aspect-square overflow-hidden rounded-xl border border-line bg-media-black lg:order-last lg:aspect-16/10 lg:self-start',
                )}
                ref={track}
            >
                {hasStage ? (
                    <div className="sticky top-0 box-content h-svh pb-(--stage-overhang) motion-reduce:absolute motion-reduce:inset-0 motion-reduce:h-auto">
                        <div
                            aria-hidden
                            className={cn(
                                'headphone-still transition-opacity duration-700',
                                status === StageStatus.Ready && 'opacity-0',
                            )}
                        >
                            <Image
                                alt=""
                                className="h-auto w-full dark:hidden"
                                sizes="(min-width: 1024px) 640px, 95vw"
                                src={HeadphonesLightImage}
                            />
                            <Image
                                alt=""
                                className="hidden h-auto w-full dark:block"
                                sizes="(min-width: 1024px) 640px, 95vw"
                                src={HeadphonesDarkImage}
                            />
                        </div>
                        <canvas
                            aria-hidden
                            className={cn(
                                'absolute inset-y-0 left-1/2 h-full w-screen max-w-none -translate-x-1/2 transition-opacity duration-700',
                                status === StageStatus.Ready
                                    ? 'opacity-100'
                                    : 'opacity-0',
                            )}
                            key={canvasKey}
                            ref={canvas}
                        />
                    </div>
                ) : (
                    <AutoplayVideo
                        className={cn(
                            'app-recording__video',
                            'absolute inset-0 size-full object-cover',
                        )}
                        video={video}
                    />
                )}
            </div>
            <div className={hasStage ? PINNED_PLAYER : 'min-w-0'}>
                {children}
            </div>
        </div>
    );
}
