import {
    Chapter,
    ChapterBody,
} from '~/app/[locale]/(app)/_components/home/chapter/Chapter';
import { ChapterHeading } from '~/app/[locale]/(app)/_components/home/chapter/ChapterHeading';
import { serverText } from '~/lib/i18n/serverText';
import { homepageContent } from '~/lib/site/content';
import { emphasisHeading } from '~/lib/site/emphasisHeading';
import { HomeSectionId } from '~/lib/site/homeSections';

import { PhotoStrip } from './PhotoStrip';
import { RecordStage } from './record/RecordStage';

export async function AboutSection() {
    const text = await serverText('site');
    const { gallery, spotifyTrackId } = homepageContent.about;
    return (
        <>
            <Chapter className="overflow-clip" partOf={HomeSectionId.About}>
                <RecordStage
                    heading={emphasisHeading(text, 'record')}
                    spotifyTrackId={spotifyTrackId}
                />
            </Chapter>
            <Chapter
                className="about-chapter scroll-mt-(--landing) overflow-clip max-md:-mt-12"
                id={HomeSectionId.About}
            >
                <PhotoStrip photos={gallery}>
                    <ChapterBody className="flex flex-col gap-5">
                        <ChapterHeading
                            className="text-[clamp(34px,10.2vw,44px)] md:text-[clamp(44px,4.8vw,70px)] lg:whitespace-nowrap lg:[&_br]:hidden"
                            heading={{
                                ...emphasisHeading(text, 'about'),
                                stacked: true,
                            }}
                        />
                        <p className="m-0 max-w-160 quiet-ground text-base text-pretty text-ink-soft">
                            {text.t('home.aboutBody')}
                        </p>
                    </ChapterBody>
                </PhotoStrip>
            </Chapter>
        </>
    );
}
