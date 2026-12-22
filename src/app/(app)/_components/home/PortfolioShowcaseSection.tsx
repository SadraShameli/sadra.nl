import * as TabsPrimitive from '@radix-ui/react-tabs';
import parse from 'html-react-parser';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { SectionTone } from '~/app/(app)/_components/SectionShell';
import { Button } from '~/components/ui/button';
import { TabsContent, TabsList } from '~/components/ui/tabs';
import { featuredPortfolioProjects, homepageContent } from '~/lib/site/content';
import { HomeSectionId } from '~/lib/site/homeSections';
import { routes } from '~/lib/site/routes';

import { CandleCovers } from './chapter/CandleCovers';
import { Chapter, ChapterBody, ChapterRule } from './chapter/Chapter';
import { ChapterHeading } from './chapter/ChapterHeading';
import { Magnetic } from './chapter/Magnetic';
import { PortfolioProjectTabs } from './PortfolioProjectTabs';
import { PortfolioStage } from './PortfolioStage';

export function PortfolioShowcaseSection() {
    const { body, heading, linkLabel, projectLinkLabel, selectorLabel } =
        homepageContent.portfolio;

    return (
        <Chapter
            className="overflow-clip py-24 lg:py-32"
            id={HomeSectionId.Portfolio}
            tone={SectionTone.Ground}
        >
            <ChapterBody className="flex flex-col gap-14 lg:gap-20">
                <ChapterRule id={HomeSectionId.Portfolio} />
                <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-end">
                    <ChapterHeading heading={heading} />
                    <div className="flex flex-col gap-6">
                        <p className="m-0 type-body text-ink-soft">{body}</p>
                        <Magnetic>
                            <Button asChild variant="outline">
                                <Link href={routes.portfolio}>
                                    {linkLabel}
                                    <ArrowRight
                                        aria-hidden
                                        data-icon="inline-end"
                                    />
                                </Link>
                            </Button>
                        </Magnetic>
                    </div>
                </div>

                <PortfolioProjectTabs>
                    <TabsList
                        aria-label={selectorLabel}
                        className="flex w-full flex-wrap justify-start gap-x-8 gap-y-1 md:gap-x-12"
                        variant="line"
                    >
                        {featuredPortfolioProjects.map(({ id, project }) => (
                            <TabsPrimitive.Trigger
                                className="project-tab min-h-11 type-display-title text-ink-muted focus-camel hover:text-ink data-[state=active]:text-camel data-[state=active]:italic"
                                key={id}
                                value={id}
                            >
                                {project.title}
                            </TabsPrimitive.Trigger>
                        ))}
                    </TabsList>

                    {featuredPortfolioProjects.map(({ id, photo, project }) => (
                        <TabsContent
                            className="project-panel relative mt-0 data-[state=active]:animate-none"
                            key={id}
                            value={id}
                        >
                            <PortfolioStage>
                                <Image
                                    alt={photo.alt}
                                    className="scale-118 object-cover"
                                    fill
                                    placeholder="blur"
                                    sizes="(min-width: 1400px) 1272px, 95vw"
                                    src={photo.image}
                                />
                                <CandleCovers className="bg-surface-raised" />
                            </PortfolioStage>
                            <div className="relative grid gap-x-12 gap-y-6 bg-ground pt-8 md:-mt-24 md:w-[78%] md:grid-cols-[auto_1fr] md:pt-10 md:pr-14 lg:-mt-32 lg:w-[68%]">
                                <div className="flex flex-col gap-2 md:max-w-70">
                                    <h3 className="project-panel__title m-0 type-display-page text-ink">
                                        {project.title}
                                    </h3>
                                    {project.role ? (
                                        <p className="m-0 text-base text-camel">
                                            {project.role}
                                        </p>
                                    ) : null}
                                    <p className="m-0 text-sm text-ink-muted">
                                        {project.date}
                                    </p>
                                </div>
                                <div className="flex flex-col gap-6">
                                    {project.summary ? (
                                        <p className="m-0 type-body text-ink-soft">
                                            {parse(project.summary)}
                                        </p>
                                    ) : null}
                                    {project.url ? (
                                        <Magnetic>
                                            <Button asChild variant="outline">
                                                <Link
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
                                        </Magnetic>
                                    ) : null}
                                </div>
                            </div>
                            <p className="m-0 mt-6 flex justify-between gap-6 text-sm text-ink-muted md:absolute md:right-0 md:bottom-0 md:mt-0 md:w-[20%] md:flex-col md:items-end md:gap-1 md:text-right">
                                <span className="type-display-caption text-ink">
                                    {photo.caption}
                                </span>
                                <span>{photo.tag}</span>
                            </p>
                        </TabsContent>
                    ))}
                </PortfolioProjectTabs>
            </ChapterBody>
        </Chapter>
    );
}
