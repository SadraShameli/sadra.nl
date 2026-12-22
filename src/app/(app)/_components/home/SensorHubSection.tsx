import { SectionTone } from '~/app/(app)/_components/SectionShell';
import { homepageContent } from '~/lib/site/content';
import { HomeSectionId } from '~/lib/site/homeSections';

import { Chapter, ChapterRule } from './chapter/Chapter';
import { ChapterHeading } from './chapter/ChapterHeading';
import { SensorStage } from './sensor/SensorStage';

export function SensorHubSection() {
    const { body, heading, videoChip } = homepageContent.sensorHub;
    return (
        <Chapter
            className="scroll-mt-0"
            id={HomeSectionId.SensorHub}
            tone={SectionTone.Alternate}
        >
            <SensorStage>
                <div className="flex flex-col gap-5 md:gap-8 short-stage:gap-3 low-stage:gap-4">
                    <ChapterRule id={HomeSectionId.SensorHub} />
                    <ChapterHeading
                        className="text-[clamp(52px,min(9vw,15svh),150px)] low-stage:text-[clamp(52px,min(9vw,11svh),96px)]"
                        heading={heading}
                    />
                    <div className="flex max-w-90 flex-col gap-3 wide-stage:max-w-[min(22.5rem,45vw)]">
                        <p className="m-0 type-body text-ink-soft">{body}</p>
                        <p className="m-0 text-sm text-ink-muted motion-reduce:max-md:hidden short-stage:hidden low-stage:hidden">
                            {videoChip}
                        </p>
                    </div>
                </div>
            </SensorStage>
        </Chapter>
    );
}
