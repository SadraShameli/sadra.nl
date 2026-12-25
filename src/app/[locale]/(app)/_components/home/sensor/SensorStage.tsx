'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { type ReactNode, useRef, useState } from 'react';

import { MediaFrame } from '~/app/[locale]/(app)/_components/home/MediaFrame';
import {
    drawnInBackground,
    type StageLoader,
    StageStatus,
    useStage,
} from '~/app/[locale]/(app)/_components/home/stage/useStage';
import {
    FlatStage,
    useStageProgress,
} from '~/app/[locale]/(app)/_components/home/stage/useStageProgress';
import SensorHubDarkImage from '~/assets/images/sensor-hub-dark.webp';
import SensorHubLightImage from '~/assets/images/sensor-hub-light.webp';
import { AutoplayVideo } from '~/components/AutoplayVideo';
import { homepageContent } from '~/lib/site/content';
import { type SensorDisplayLine } from '~/lib/site/stage/sensor/SensorDisplay';
import { StageKind } from '~/lib/site/stage/StageRecipe';
import { cn } from '~/lib/utilities';

const RESTING_AT = 0.86;
const STARTS_AT = 0;
const PICTURE_SIZES = '(min-width: 768px) 600px, 80vw';

export function SensorStage({ children }: { readonly children: ReactNode }) {
    const track = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const t = useTranslations('site.home.metrics');
    const { metrics, video } = homepageContent.sensorHub;
    const [loadSensor] = useState(() =>
        sensorLoader(
            metrics.map(({ metric, unit }) => ({ label: t(metric), unit })),
        ),
    );
    const { exact, isStill } = useStageProgress(
        track,
        RESTING_AT,
        STARTS_AT,
        FlatStage.Rests,
    );
    const { canvasKey, status } = useStage(canvas, loadSensor, exact);

    return (
        <div
            className="h-[210svh] motion-reduce:h-auto flat-stage:h-auto"
            ref={track}
        >
            <div className="sticky top-0 box-content h-svh min-h-120 overflow-clip pb-(--stage-overhang) motion-reduce:relative motion-reduce:h-[72svh] flat-stage:relative">
                {isStill || status === StageStatus.Unavailable ? (
                    <div className="absolute inset-0 mx-auto flex max-w-site items-end justify-end px-6 pb-16 wide-stage:items-center wide-stage:pb-0">
                        {isStill ? (
                            <SensorHubPicture />
                        ) : (
                            <MediaFrame className="w-4/5 md:w-1/2 wide-stage:w-[56%]">
                                <AutoplayVideo
                                    className="size-full bg-media-black object-cover"
                                    video={video}
                                />
                            </MediaFrame>
                        )}
                    </div>
                ) : null}
                {isStill ? null : (
                    <canvas
                        aria-hidden
                        className={cn(
                            'pointer-events-none absolute inset-0 size-full transition-opacity duration-700',
                            status === StageStatus.Ready
                                ? 'opacity-100'
                                : 'opacity-0',
                        )}
                        key={canvasKey}
                        ref={canvas}
                    />
                )}
                <div className="relative mx-auto flex h-full max-w-site flex-col px-6 pt-28 wide-stage:justify-center wide-stage:pt-header">
                    {children}
                </div>
            </div>
        </div>
    );
}

function SensorHubPicture() {
    return (
        <>
            <Image
                alt=""
                className="mx-auto h-auto w-4/5 md:w-1/2 dark:hidden wide-stage:mr-0"
                sizes={PICTURE_SIZES}
                src={SensorHubLightImage}
            />
            <Image
                alt=""
                className="mx-auto hidden h-auto w-4/5 md:w-1/2 dark:block wide-stage:mr-0"
                sizes={PICTURE_SIZES}
                src={SensorHubDarkImage}
            />
        </>
    );
}

function sensorLoader(lines: readonly SensorDisplayLine[]): StageLoader {
    return drawnInBackground(() => {
        const font = getComputedStyle(document.documentElement)
            .getPropertyValue('--font-geist-mono')
            .trim();
        return {
            content: { font, lines },
            fonts: [`500 44px ${font}`, `600 44px ${font}`],
            kind: StageKind.Sensor,
        };
    });
}
