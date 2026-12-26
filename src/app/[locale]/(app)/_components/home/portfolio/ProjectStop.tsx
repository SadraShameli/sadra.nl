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

import { useTitleReveal } from '~/app/[locale]/(app)/_components/home/chapter/useTitleReveal';
import { HomeSectionLink } from '~/app/[locale]/(app)/_components/navigation/HomeSectionLink';
import { ProjectSiteLink } from '~/app/[locale]/(app)/_components/navigation/ProjectSiteLink';
import { RevealWord } from '~/components/RevealWord';
import { type FeaturedPortfolioProject } from '~/lib/site/content';
import { type DriveTimeline } from '~/lib/site/drive/driveTimeline';
import { featuredProjectAnchor } from '~/lib/site/featuredProject';

export function ProjectStop({
    featured: { id, image, lineKey, section, titleKey, url },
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
    const linkVisibility = useTransform(textShare, (share) =>
        share === 0 ? 'hidden' : 'visible',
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
                            <p className="drive__line m-0 text-base text-camel">
                                <StopWords
                                    firstIndex={titleWords.length}
                                    isEmphasis
                                    words={t(`${id}.role`).split(' ')}
                                />
                            </p>
                        </div>
                        <p className="drive__line m-0 max-w-80 type-body text-ink-soft wide-stage:max-w-72">
                            {navigation(lineKey)}
                        </p>
                        {section === undefined && url === undefined ? null : (
                            <motion.p
                                className="drive__link m-0"
                                style={
                                    {
                                        '--link-visibility': linkVisibility,
                                    } as MotionStyle
                                }
                            >
                                {section === undefined ? null : (
                                    <HomeSectionLink
                                        className="inline-flex min-h-10 items-center rounded-sm text-base text-ink underline decoration-line-hover underline-offset-4 focus-camel hover:decoration-ink"
                                        section={section}
                                    >
                                        {t('lookInside')}
                                    </HomeSectionLink>
                                )}
                                {url === undefined ? null : (
                                    <ProjectSiteLink
                                        className="min-h-10 text-base"
                                        url={url}
                                    />
                                )}
                            </motion.p>
                        )}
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
