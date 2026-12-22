import {
    Chapter,
    ChapterBody,
} from '~/app/(app)/_components/home/chapter/Chapter';
import { ChapterHeading } from '~/app/(app)/_components/home/chapter/ChapterHeading';
import { SectionTone } from '~/app/(app)/_components/SectionShell';
import { homepageContent } from '~/lib/site/content';
import { HomeSectionId } from '~/lib/site/homeSections';

import { PhotoStrip } from './PhotoStrip';
import { RecordStage } from './record/RecordStage';

export function AboutSection() {
    const { gallery, heading, record } = homepageContent.about;
    return (
        <Chapter
            className="about-chapter scroll-mt-(--landing) overflow-clip pb-24 lg:pb-32"
            id={HomeSectionId.About}
            tone={SectionTone.Ground}
        >
            <PhotoStrip photos={gallery}>
                <ChapterBody>
                    <ChapterHeading
                        className="lg:whitespace-nowrap"
                        heading={heading}
                    />
                </ChapterBody>
            </PhotoStrip>

            <RecordStage record={record} />
        </Chapter>
    );
}
