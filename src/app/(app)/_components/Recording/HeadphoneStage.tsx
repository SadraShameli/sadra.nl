'use client';

import { type ReactNode, useRef } from 'react';

import {
    type StageLoader,
    StageStatus,
    useStage,
} from '~/app/(app)/_components/home/stage/useStage';
import { useStageProgress } from '~/app/(app)/_components/home/stage/useStageProgress';
import { AutoplayVideo } from '~/components/AutoplayVideo';
import { type LoopingVideo } from '~/lib/site/content';
import { cn } from '~/lib/utilities';

import {
    HEADPHONE_TRACK,
    PINNED_PLAYER,
    RECORDING_GRID,
} from './recordingLayout';

const RESTING_AT = 0.5;
const STARTS_AT = 0.6;

const loadHeadphone: StageLoader = async () => {
    const { HeadphoneScene } = await import('~/lib/site/stage/HeadphoneScene');
    return async (options) => {
        const scene = new HeadphoneScene(options);
        await scene.prepare();
        return scene;
    };
};

export function HeadphoneStage({
    children,
    video,
}: {
    readonly children: ReactNode;
    readonly video: LoopingVideo;
}) {
    const track = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const { exact } = useStageProgress(track, RESTING_AT, STARTS_AT);
    const status = useStage(canvas, loadHeadphone, exact);
    const hasStage = status !== StageStatus.Unavailable;

    return (
        <div
            className={cn(
                'app-recording',
                RECORDING_GRID,
                !hasStage && 'gap-4',
            )}
        >
            <div
                className={cn(
                    'relative min-w-0',
                    hasStage
                        ? ['pointer-events-none', HEADPHONE_TRACK]
                        : 'aspect-square overflow-hidden rounded-xl border border-line bg-media-black lg:order-last lg:aspect-auto',
                )}
                ref={track}
            >
                {hasStage ? (
                    <div className="sticky top-0 box-content h-svh pb-(--stage-overhang) motion-reduce:absolute motion-reduce:inset-0 motion-reduce:h-auto">
                        <canvas
                            aria-hidden
                            className={cn(
                                'absolute inset-y-0 left-1/2 h-full w-screen max-w-none -translate-x-1/2 transition-opacity duration-700',
                                status === StageStatus.Ready
                                    ? 'opacity-100'
                                    : 'opacity-0',
                            )}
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
