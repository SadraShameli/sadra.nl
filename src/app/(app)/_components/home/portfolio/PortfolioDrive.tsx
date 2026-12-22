'use client';

import { motion, useTransform } from 'framer-motion';
import { type CSSProperties, useRef, useState } from 'react';

import { ChapterHeading } from '~/app/(app)/_components/home/chapter/ChapterHeading';
import {
    type StageLoader,
    StageStatus,
    useStage,
} from '~/app/(app)/_components/home/stage/useStage';
import { useStageProgress } from '~/app/(app)/_components/home/stage/useStageProgress';
import {
    type EmphasisHeading,
    featuredPortfolioProjects,
    homepageContent,
} from '~/lib/site/content';
import {
    DriveTimeline,
    INTRO_HEIGHT,
    LAST_STOP_HEIGHT,
    STOP_HEIGHT,
} from '~/lib/site/drive/driveTimeline';
import { cn } from '~/lib/utilities';

import { ProjectStop } from './ProjectStop';

const TIMELINE = new DriveTimeline(featuredPortfolioProjects.length);
const RESTING_AT = TIMELINE.progressAt(0);
const STARTS_AT = 1;
const SHOP_NAME = 'Mino Markt & Grill';
const TRACK_HEIGHTS = {
    '--drive-intro': `${INTRO_HEIGHT}svh`,
    '--drive-last-stop': `${LAST_STOP_HEIGHT}svh`,
    '--drive-stop': `${STOP_HEIGHT}svh`,
} as CSSProperties;

export function PortfolioDrive() {
    const track = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const { heading } = homepageContent.portfolio;
    const [loadDrive] = useState(() => driveLoader(heading));
    const { exact } = useStageProgress(track, RESTING_AT, STARTS_AT);
    const stage = useStage(canvas, loadDrive, exact);
    const scrim = useTransform(exact, (progress) => TIMELINE.scrim(progress));

    return (
        <div
            className="drive"
            data-stage={stage}
            ref={track}
            style={TRACK_HEIGHTS}
        >
            <div aria-hidden className="drive__world">
                <div className="drive__view">
                    {stage === StageStatus.Unavailable ? null : (
                        <canvas
                            className={cn(
                                'absolute inset-0 size-full touch-pan-y transition-opacity duration-700',
                                stage === StageStatus.Ready
                                    ? 'opacity-100'
                                    : 'opacity-0',
                            )}
                            ref={canvas}
                        />
                    )}
                    <motion.div
                        className="drive__scrim"
                        style={{ opacity: scrim }}
                    />
                </div>
            </div>
            <div className="drive__intro">
                <ChapterHeading
                    className="text-[clamp(40px,5.4vw,80px)]"
                    heading={heading}
                />
            </div>
            {featuredPortfolioProjects.map((featured, stop) => (
                <ProjectStop
                    featured={featured}
                    key={featured.id}
                    progress={exact}
                    stop={stop}
                    timeline={TIMELINE}
                />
            ))}
        </div>
    );
}

function driveLoader({ before = '', emphasis }: EmphasisHeading): StageLoader {
    return async () => {
        const { DriveScene } = await import('~/lib/site/stage/DriveScene');
        const style = getComputedStyle(document.body);
        const font = style.getPropertyValue('--font-serif').trim();
        const monoFont = style.getPropertyValue('--font-mono').trim();
        await Promise.all([
            document.fonts.load(`500 224px ${font}`),
            document.fonts.load(`italic 500 224px ${font}`),
            document.fonts.load(`500 44px ${monoFont}`),
        ]);
        return async (options) => {
            const scene = new DriveScene(options, {
                font,
                monoFont,
                reading: { label: 'Loudness', unit: 'dB' },
                shopName: SHOP_NAME,
                timeline: TIMELINE,
                title: { before, emphasis },
            });
            await scene.prepare();
            return scene;
        };
    };
}
