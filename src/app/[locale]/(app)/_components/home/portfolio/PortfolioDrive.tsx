'use client';

import { motion, useTransform } from 'framer-motion';
import { type CSSProperties, useRef, useState } from 'react';

import { ChapterHeading } from '~/app/[locale]/(app)/_components/home/chapter/ChapterHeading';
import {
    drawnInBackground,
    type StageLoader,
    StageStatus,
    useStage,
} from '~/app/[locale]/(app)/_components/home/stage/useStage';
import { useStageProgress } from '~/app/[locale]/(app)/_components/home/stage/useStageProgress';
import { useText } from '~/lib/i18n/useText';
import {
    type EmphasisHeading,
    featuredPortfolioProjects,
} from '~/lib/site/content';
import {
    DriveTimeline,
    INTRO_HEIGHT,
    LAST_STOP_HEIGHT,
    STOP_HEIGHT,
} from '~/lib/site/drive/driveTimeline';
import { emphasisHeading } from '~/lib/site/emphasisHeading';
import { StageKind } from '~/lib/site/stage/StageRecipe';
import { cn } from '~/lib/utilities';

import { ProjectStop } from './ProjectStop';

const TIMELINE = new DriveTimeline(featuredPortfolioProjects.length);
const RESTING_AT = TIMELINE.progressAt(0);
const STARTS_AT = 1;
const BOOK_TITLE = 'منشور اندیشه توسعه ایرانی';
const SHOP_NAME = 'Mino Markt & Grill';
const TRACK_HEIGHTS = {
    '--drive-intro': `${INTRO_HEIGHT}svh`,
    '--drive-last-stop': `${LAST_STOP_HEIGHT}svh`,
    '--drive-stop': `${STOP_HEIGHT}svh`,
} as CSSProperties;

export function PortfolioDrive() {
    const track = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const text = useText('site');
    const heading = emphasisHeading(text, 'portfolio');
    const [loadDrive] = useState(() =>
        driveLoader(heading, text.t('home.metrics.loudness')),
    );
    const { exact, isStill } = useStageProgress(track, RESTING_AT, STARTS_AT);
    const { canvasKey, status: stage } = useStage(canvas, loadDrive, exact);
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
                    {isStill || stage === StageStatus.Unavailable ? null : (
                        <canvas
                            className={cn(
                                'absolute inset-0 size-full touch-pan-y transition-opacity duration-700',
                                stage === StageStatus.Ready
                                    ? 'opacity-100'
                                    : 'opacity-0',
                            )}
                            key={canvasKey}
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

function driveLoader(
    { before, emphasis }: EmphasisHeading,
    readingLabel: string,
): StageLoader {
    return drawnInBackground(() => {
        const style = getComputedStyle(document.body);
        const font = style.getPropertyValue('--font-serif').trim();
        const monoFont = style.getPropertyValue('--font-mono').trim();
        return {
            content: {
                bookTitle: BOOK_TITLE,
                font,
                monoFont,
                reading: { label: readingLabel, unit: 'dB' },
                shopName: SHOP_NAME,
                stops: TIMELINE.stops,
                title: { before, emphasis },
            },
            fonts: [
                `400 224px ${font}`,
                `italic 400 224px ${font}`,
                `600 44px ${monoFont}`,
            ],
            kind: StageKind.Drive,
        };
    });
}
