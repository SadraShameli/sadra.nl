import { type Metadata } from 'next';
import { Suspense } from 'react';

import { SectionTone } from '~/app/(app)/_components/SectionShell';
import { PageTransition } from '~/components/PageTransition';
import { homepageContent, siteContent } from '~/lib/site/content';
import { HomeSectionId } from '~/lib/site/homeSections';
import { buildPublicPageMetadata } from '~/lib/site/metadata';
import { routes } from '~/lib/site/routes';

import { AboutSection } from './_components/home/about/AboutSection';
import {
    Chapter,
    ChapterBody,
    ChapterRule,
} from './_components/home/chapter/Chapter';
import { ChapterHeading } from './_components/home/chapter/ChapterHeading';
import { ConsoleRise } from './_components/home/ConsoleRise';
import {
    DeferredReadings,
    DeferredRecordings,
} from './_components/home/DeferredSensors';
import { HeroLead } from './_components/home/hero/HeroLead';
import { HeroStage } from './_components/home/hero/HeroStage';
import {
    OwnerHeroFigures,
    PlaceholderHeroFigures,
} from './_components/home/hero/OwnerHeroFigures';
import { NoiseHeading } from './_components/home/NoiseHeading';
import { PortfolioShowcaseSection } from './_components/home/PortfolioShowcaseSection';
import { SensorHubSection } from './_components/home/SensorHubSection';
import { ToolBoard } from './_components/home/tools/ToolBoard';

export const metadata: Metadata = buildPublicPageMetadata({
    absoluteTitle: true,
    canonical: routes.home,
    description: siteContent.metaDescription,
    title: homepageContent.metaTitle,
});

export const ensureStatic = 'prefetch';

export default function HomePage() {
    const { live, recordings, tools } = homepageContent;
    return (
        <PageTransition>
            <main className={'app-home'}>
                <HeroStage
                    figures={
                        <Suspense fallback={<PlaceholderHeroFigures />}>
                            <OwnerHeroFigures />
                        </Suspense>
                    }
                    lead={<HeroLead />}
                />

                <Chapter
                    className="overflow-clip pt-24 lg:pt-32"
                    id={HomeSectionId.Tools}
                    tone={SectionTone.Alternate}
                >
                    <ChapterBody className="flex flex-col gap-14 lg:gap-20">
                        <ChapterRule id={HomeSectionId.Tools} />
                        <div className="mb-12 flex flex-col gap-8 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
                            <ChapterHeading heading={tools.heading} />
                            <p className="m-0 max-w-88 type-body text-ink-soft">
                                {tools.body}
                            </p>
                        </div>
                    </ChapterBody>
                    <ToolBoard />
                </Chapter>

                <PortfolioShowcaseSection />

                <SensorHubSection />

                <Chapter
                    className="overflow-clip py-24 lg:py-32"
                    id={HomeSectionId.Readings}
                    tone={SectionTone.Ground}
                >
                    <ChapterBody className="flex flex-col gap-14 lg:gap-20">
                        <ChapterRule id={HomeSectionId.Readings} />
                        <div className="grid gap-8 lg:grid-cols-[22rem_1fr] lg:items-end">
                            <p className="m-0 type-body text-ink-soft max-lg:row-start-2">
                                {live.body}
                            </p>
                            <ChapterHeading
                                className="lg:text-right"
                                heading={live.heading}
                            />
                        </div>
                        <ConsoleRise>
                            <DeferredReadings />
                        </ConsoleRise>
                    </ChapterBody>
                </Chapter>

                <Chapter
                    className="overflow-clip py-24 lg:py-32"
                    id={HomeSectionId.Recordings}
                    tone={SectionTone.Alternate}
                >
                    <ChapterBody className="flex flex-col gap-14 lg:gap-20">
                        <ChapterRule id={HomeSectionId.Recordings} />
                        <NoiseHeading heading={recordings.heading} />
                        <p className="m-0 max-w-100 type-body text-ink-soft lg:ml-auto">
                            {recordings.body}
                        </p>
                        <DeferredRecordings
                            decorChip={recordings.decorChip}
                            decorVideo={recordings.decorVideo}
                        />
                    </ChapterBody>
                </Chapter>

                <AboutSection />
            </main>
        </PageTransition>
    );
}
