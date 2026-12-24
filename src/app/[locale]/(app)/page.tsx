import { type Metadata } from 'next';

import { PageTransition } from '~/components/PageTransition';
import { ScopedMessages } from '~/components/ScopedMessages';
import { serverText } from '~/lib/i18n/serverText';
import { homepageContent, siteContent } from '~/lib/site/content';
import { emphasisHeading } from '~/lib/site/emphasisHeading';
import { HomeSectionId } from '~/lib/site/homeSections';
import { buildPublicPageMetadata } from '~/lib/site/metadata';
import { routes } from '~/lib/site/routes';

import { AboutSection } from './_components/home/about/AboutSection';
import { Chapter, ChapterBody } from './_components/home/chapter/Chapter';
import { ChapterHeading } from './_components/home/chapter/ChapterHeading';
import { ConsoleRise } from './_components/home/ConsoleRise';
import { HeroStage } from './_components/home/hero/HeroStage';
import { PortfolioDrive } from './_components/home/portfolio/PortfolioDrive';
import { SectionRail } from './_components/home/rail/SectionRail';
import { SensorHubSection } from './_components/home/SensorHubSection';
import { ToolBoard } from './_components/home/tools/ToolBoard';
import ReadingSection from './_components/Reading/Reading';
import RecordingSection from './_components/Recording/Recording';

export async function generateMetadata(): Promise<Metadata> {
    const { format, t } = await serverText('site');
    const { name } = siteContent.manifest;
    return buildPublicPageMetadata({
        absoluteTitle: true,
        canonical: routes.home,
        description: t('identity.description', { name }),
        locale: format.locale,
        title: t('home.metaTitle', { name }),
    });
}

export const ensureStatic = 'prefetch';

export default async function HomePage() {
    const text = await serverText('site');
    return (
        <PageTransition>
            <ScopedMessages namespaces={['sensorHub', 'site']}>
                <main className="app-home overflow-x-clip">
                    <HeroStage />

                    <Chapter
                        className="overflow-clip pt-24 lg:pt-32"
                        id={HomeSectionId.Tools}
                    >
                        <ChapterBody className="flex flex-col gap-14 lg:gap-20">
                            <ChapterHeading
                                className="mb-12 lg:mb-16"
                                heading={emphasisHeading(text, 'tools')}
                            />
                        </ChapterBody>
                        <ToolBoard />
                    </Chapter>

                    <Chapter id={HomeSectionId.Portfolio}>
                        <PortfolioDrive />
                    </Chapter>

                    <SensorHubSection />

                    <Chapter
                        className="overflow-clip pt-24 lg:pt-32"
                        id={HomeSectionId.Readings}
                    >
                        <ChapterBody className="flex flex-col gap-14 lg:gap-20">
                            <div className="grid gap-8 lg:grid-cols-[22rem_1fr] lg:items-end">
                                <p className="m-0 type-body text-ink-soft max-lg:row-start-2">
                                    {text.t('home.readingsBody')}
                                </p>
                                <ChapterHeading
                                    className="lg:text-right"
                                    heading={emphasisHeading(text, 'readings')}
                                />
                            </div>
                            <ConsoleRise>
                                <ReadingSection />
                            </ConsoleRise>
                        </ChapterBody>
                    </Chapter>

                    <Chapter
                        className="overflow-clip pt-24 max-lg:scroll-mt-0 lg:pt-32"
                        id={HomeSectionId.Recordings}
                    >
                        <ChapterBody className="recordings flex flex-col gap-14 lg:gap-20">
                            <div className="recordings__intro">
                                <div className="recordings__words">
                                    <ChapterHeading
                                        heading={{
                                            ...emphasisHeading(
                                                text,
                                                'recordings',
                                            ),
                                            stacked: true,
                                        }}
                                    />
                                </div>
                            </div>
                            <RecordingSection
                                decorVideo={
                                    homepageContent.recordings.decorVideo
                                }
                            />
                        </ChapterBody>
                    </Chapter>

                    <AboutSection />
                </main>
                <SectionRail />
            </ScopedMessages>
        </PageTransition>
    );
}
