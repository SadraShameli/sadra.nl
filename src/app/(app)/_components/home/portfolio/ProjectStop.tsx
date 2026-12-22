'use client';

import {
    motion,
    type MotionStyle,
    type MotionValue,
    useTransform,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Button } from '~/components/ui/button';
import {
    type FeaturedPortfolioProject,
    homepageContent,
} from '~/lib/site/content';
import { type DriveTimeline } from '~/lib/site/drive/driveTimeline';
import { featuredProjectAnchor } from '~/lib/site/featuredProject';
import { routes } from '~/lib/site/routes';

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
    const { linkLabel, projectLinkLabel } = homepageContent.portfolio;
    const textShare = useTransform(progress, (value) =>
        timeline.textAt(stop, value),
    );
    const isLast = stop === timeline.stops - 1;

    return (
        <article
            className="drive__stop"
            data-last={isLast}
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
                        <div className="flex flex-wrap gap-3 pt-2 empty:hidden">
                            {project.url ? (
                                <Button asChild variant="outline">
                                    <Link
                                        aria-label={`${projectLinkLabel}: ${project.title}`}
                                        href={project.url}
                                        rel="noreferrer"
                                        target="_blank"
                                    >
                                        {projectLinkLabel}
                                        <ArrowUpRight
                                            aria-hidden
                                            data-icon="inline-end"
                                        />
                                    </Link>
                                </Button>
                            ) : null}
                            {isLast ? (
                                <Button asChild variant="ghost">
                                    <Link href={routes.portfolio}>
                                        {linkLabel}
                                        <ArrowRight
                                            aria-hidden
                                            data-icon="inline-end"
                                        />
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    </div>
                </motion.div>
            </div>
        </article>
    );
}
