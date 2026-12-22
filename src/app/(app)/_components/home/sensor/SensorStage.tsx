'use client';

import { motion, useMotionValueEvent, useTransform } from 'framer-motion';
import { type ReactNode, useRef, useState } from 'react';

import {
    MediaAspect,
    MediaFrame,
} from '~/app/(app)/_components/home/MediaFrame';
import {
    type StageLoader,
    StageStatus,
    useStage,
} from '~/app/(app)/_components/home/stage/useStage';
import { useStageProgress } from '~/app/(app)/_components/home/stage/useStageProgress';
import { AutoplayVideo } from '~/components/AutoplayVideo';
import { homepageContent } from '~/lib/site/content';
import { cn } from '~/lib/utilities';

import { SensorMetrics } from './SensorMetrics';
import { activeMetricAt } from './sensorProgress';

const RESTING_AT = 0.86;

const loadSensor: StageLoader = async () => {
    const { SensorScene } = await import('~/lib/site/stage/SensorScene');
    const font = getComputedStyle(document.documentElement)
        .getPropertyValue('--font-jetbrains-mono')
        .trim();
    await document.fonts.load(`500 44px ${font}`);
    return async (options) => {
        const scene = new SensorScene(
            options,
            {
                activeAt: activeMetricAt,
                lines: homepageContent.sensorHub.metrics,
            },
            font,
        );
        await scene.compile();
        return scene;
    };
};

export function SensorStage({ children }: { readonly children: ReactNode }) {
    const track = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const { exact, isStill, smooth } = useStageProgress(track, RESTING_AT);
    const [scrolledTo, setScrolledTo] = useState(0);
    const active = isStill ? activeMetricAt(RESTING_AT) : scrolledTo;
    const status = useStage(canvas, loadSensor, exact);
    const textShift = useTransform(smooth, [0, 1], ['0svh', '-9svh']);
    useMotionValueEvent(exact, 'change', (value) =>
        setScrolledTo(activeMetricAt(value)),
    );
    const { video } = homepageContent.sensorHub;

    return (
        <div
            className="h-[320svh] motion-reduce:h-auto flat-stage:h-auto"
            ref={track}
        >
            <div className="sticky top-0 h-svh min-h-160 overflow-clip motion-reduce:relative flat-stage:relative">
                {status === StageStatus.Unavailable ? (
                    <div className="absolute inset-0 mx-auto flex max-w-site items-end justify-end px-6 pb-62 md:pb-72 wide-stage:items-center wide-stage:pb-0 short-stage:hidden">
                        <MediaFrame
                            aspect={MediaAspect.Video}
                            className="w-4/5 md:w-1/2 wide-stage:w-[56%]"
                        >
                            <AutoplayVideo
                                className="size-full bg-media-black object-cover"
                                video={video}
                            />
                        </MediaFrame>
                    </div>
                ) : null}
                <canvas
                    aria-hidden
                    className={cn(
                        'pointer-events-none absolute inset-0 size-full transition-opacity duration-700',
                        status === StageStatus.Ready
                            ? 'opacity-100'
                            : 'opacity-0',
                    )}
                    ref={canvas}
                />
                <div className="relative mx-auto flex h-full max-w-site flex-col justify-between gap-10 px-6 pt-28 pb-6 md:pt-30 md:pb-10 short-stage:gap-4 short-stage:pt-24 short-stage:pb-4 low-stage:gap-4 low-stage:pt-24 low-stage:pb-5">
                    <motion.div style={isStill ? undefined : { y: textShift }}>
                        {children}
                    </motion.div>
                    <SensorMetrics active={active} />
                </div>
            </div>
        </div>
    );
}
