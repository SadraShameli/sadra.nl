'use client';

import {
    motion,
    type MotionStyle,
    type MotionValue,
    useTransform,
} from 'framer-motion';
import Image from 'next/image';

import { type FeaturedPortfolioProject } from '~/lib/site/content';
import { type DriveTimeline } from '~/lib/site/drive/driveTimeline';
import { featuredProjectAnchor } from '~/lib/site/featuredProject';

export function ProjectStop({
    featured: { id, line, photo, project },
    progress,
    stop,
    timeline,
}: {
    readonly featured: FeaturedPortfolioProject;
    readonly progress: MotionValue<number>;
    readonly stop: number;
    readonly timeline: DriveTimeline;
}) {
    const textShare = useTransform(progress, (value) =>
        timeline.textAt(stop, value),
    );

    return (
        <article
            className="drive__stop"
            data-last={stop === timeline.stops - 1}
            id={featuredProjectAnchor(id)}
        >
            <div className="drive__pin">
                <motion.div
                    className="drive__text"
                    style={{ '--stop-text': textShare } as MotionStyle}
                >
                    <Image
                        alt={photo.alt}
                        className="drive__photo"
                        placeholder="blur"
                        sizes="(min-width: 768px) 40vw, 95vw"
                        src={photo.image}
                    />
                    <div className="flex flex-col gap-4">
                        <h3 className="m-0 type-display-page text-ink">
                            {project.title}
                        </h3>
                        {project.role ? (
                            <p className="m-0 text-base text-camel">
                                {project.role}
                            </p>
                        ) : null}
                        <p className="m-0 max-w-80 type-body text-ink-soft wide-stage:max-w-72">
                            {line}
                        </p>
                    </div>
                </motion.div>
            </div>
        </article>
    );
}
