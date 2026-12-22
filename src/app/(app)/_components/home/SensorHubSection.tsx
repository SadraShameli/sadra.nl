import { SectionTone } from '~/app/(app)/_components/SectionShell';
import { homepageContent } from '~/lib/site/content';
import { HomeSectionId } from '~/lib/site/homeSections';

import { Chapter } from './chapter/Chapter';
import { ChapterHeading } from './chapter/ChapterHeading';
import { SensorStage } from './sensor/SensorStage';

export function SensorHubSection() {
    const { body, heading } = homepageContent.sensorHub;
    return (
        <Chapter
            className="scroll-mt-0"
            id={HomeSectionId.SensorHub}
            tone={SectionTone.Alternate}
        >
            <SensorStage>
                <div className="flex flex-col gap-5 md:gap-8 short-stage:gap-3 low-stage:gap-4">
                    <ChapterHeading
                        className="text-[clamp(44px,min(6.2vw,11svh),92px)]"
                        heading={heading}
                    />
                    <p className="m-0 max-w-90 type-body text-ink-soft wide-stage:max-w-[min(22.5rem,45vw)]">
                        {body}
                    </p>
                </div>
            </SensorStage>
        </Chapter>
    );
}
