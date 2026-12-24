'use client';

import {
    motion,
    type MotionStyle,
    type MotionValue,
    useTransform,
} from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Fragment, useRef } from 'react';

import { RevealWord } from '~/app/[locale]/(app)/_components/home/chapter/RevealWord';
import { useTitleReveal } from '~/app/[locale]/(app)/_components/home/chapter/useTitleReveal';
import { type FeaturedPortfolioProject } from '~/lib/site/content';
import { type DriveTimeline } from '~/lib/site/drive/driveTimeline';
import { featuredProjectAnchor } from '~/lib/site/featuredProject';

export function ProjectStop({
    featured: { id, image, titleKey },
    progress,
    stop,
    timeline,
}: {
    readonly featured: FeaturedPortfolioProject;
    readonly progress: MotionValue<number>;
    readonly stop: number;
    readonly timeline: DriveTimeline;
}) {
    const navigation = useTranslations('navigation');
    const t = useTranslations('site.home.projects');
    const textShare = useTransform(progress, (value) =>
        timeline.textAt(stop, value),
    );
    const text = useRef<HTMLDivElement>(null);
    const heading = useRef<HTMLDivElement>(null);
    useTitleReveal(heading, { share: textShare, text });
    const titleWords = navigation(titleKey).split(' ');

    return (
        <article
            className="drive__stop"
            data-last={stop === timeline.stops - 1}
            id={featuredProjectAnchor(id)}
        >
            <div className="drive__pin">
                <motion.div
                    className="drive__text"
                    ref={text}
                    style={{ '--stop-text': textShare } as MotionStyle}
                >
                    <Image
                        alt={t(`${id}.alt`)}
                        className="drive__photo"
                        placeholder="blur"
                        sizes="(min-width: 768px) 40vw, 95vw"
                        src={image}
                    />
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-4" ref={heading}>
                            <h3 className="m-0 type-display-page text-ink">
                                <StopWords words={titleWords} />
                            </h3>
                            <p className="m-0 text-base text-camel">
                                <StopWords
                                    firstIndex={titleWords.length}
                                    isEmphasis
                                    words={t(`${id}.role`).split(' ')}
                                />
                            </p>
                        </div>
                        <p className="m-0 max-w-80 type-body text-ink-soft wide-stage:max-w-72">
                            {t(`${id}.line`)}
                        </p>
                    </div>
                </motion.div>
            </div>
        </article>
    );
}

function StopWords({
    firstIndex = 0,
    isEmphasis = false,
    words,
}: {
    readonly firstIndex?: number;
    readonly isEmphasis?: boolean;
    readonly words: readonly string[];
}) {
    return words.map((word, index) => (
        <Fragment key={index}>
            {index === 0 ? null : ' '}
            <RevealWord index={firstIndex + index} isEmphasis={isEmphasis}>
                {word}
            </RevealWord>
        </Fragment>
    ));
}
