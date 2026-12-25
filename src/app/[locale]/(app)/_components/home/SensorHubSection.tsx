import { serverText } from '~/lib/i18n/serverText';
import { emphasisHeading } from '~/lib/site/emphasisHeading';
import { HomeSectionId } from '~/lib/site/homeSections';

import { Chapter } from './chapter/Chapter';
import { ChapterHeading } from './chapter/ChapterHeading';
import { SensorStage } from './sensor/SensorStage';

export async function SensorHubSection() {
    const text = await serverText('site');
    return (
        <Chapter className="scroll-mt-0" id={HomeSectionId.SensorHub}>
            <SensorStage>
                <div className="flex flex-col gap-8">
                    <ChapterHeading
                        className="text-[clamp(44px,min(6.2vw,11svh),92px)]"
                        heading={emphasisHeading(text, 'sensorHub')}
                    />
                    <p className="m-0 w-fit max-w-90 quiet-ground type-body text-ink-soft wide-stage:max-w-[min(22.5rem,45vw)]">
                        {text.t('home.sensorHubBody')}
                    </p>
                </div>
            </SensorStage>
        </Chapter>
    );
}
