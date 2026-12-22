import {
    Chapter,
    ChapterBody,
} from '~/app/(app)/_components/home/chapter/Chapter';
import { ChapterHeading } from '~/app/(app)/_components/home/chapter/ChapterHeading';
import { homepageContent } from '~/lib/site/content';
import { HomeSectionId } from '~/lib/site/homeSections';

import { PhotoStrip } from './PhotoStrip';
import { RecordStage } from './record/RecordStage';

export function AboutSection() {
    const { gallery, heading, record } = homepageContent.about;
    return (
        <>
            <Chapter className="overflow-clip">
                <RecordStage record={record} />
            </Chapter>
            <Chapter
                className="about-chapter scroll-mt-(--landing) overflow-clip max-md:-mt-12"
                id={HomeSectionId.About}
            >
                <PhotoStrip photos={gallery}>
                    <ChapterBody>
                        <ChapterHeading
                            className="text-[clamp(44px,4.8vw,70px)] lg:whitespace-nowrap"
                            heading={heading}
                        />
                    </ChapterBody>
                </PhotoStrip>
            </Chapter>
        </>
    );
}
