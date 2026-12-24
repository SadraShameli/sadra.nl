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
            <Chapter className="overflow-clip">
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
                    <ChapterBody>
                        <ChapterHeading
                            className="text-[clamp(44px,4.8vw,70px)] lg:whitespace-nowrap"
                            heading={emphasisHeading(text, 'about')}
                        />
                    </ChapterBody>
                </PhotoStrip>
            </Chapter>
        </>
    );
}
