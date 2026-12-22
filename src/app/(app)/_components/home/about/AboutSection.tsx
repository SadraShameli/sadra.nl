import {
    Chapter,
    ChapterBody,
} from '~/app/(app)/_components/home/chapter/Chapter';
import { ChapterHeading } from '~/app/(app)/_components/home/chapter/ChapterHeading';
import { SectionTone } from '~/app/(app)/_components/SectionShell';
import { homepageContent } from '~/lib/site/content';
import { HomeSectionId } from '~/lib/site/homeSections';

import { GarageIllustration } from './GarageIllustration';
import { PhotoStrip } from './PhotoStrip';

export function AboutSection() {
    const { gallery, garage, heading, spotifyEmbedUrl, spotifyLabel } =
        homepageContent.about;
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

            <ChapterBody className="mt-12 grid items-end gap-16 lg:mt-16 lg:grid-cols-[1.75fr_1fr]">
                <figure className="m-0 flex flex-col gap-5">
                    <GarageIllustration label={garage.alt} />
                    <figcaption className="flex items-baseline justify-between gap-6 border-t border-line pt-4">
                        <span className="type-display-label text-ink italic">
                            {garage.caption}
                        </span>
                        <span className="text-sm text-camel">{garage.tag}</span>
                    </figcaption>
                </figure>
                <div className="flex flex-col gap-4">
                    <iframe
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        className="h-38 w-full rounded-xl border-0"
                        loading="lazy"
                        src={spotifyEmbedUrl}
                        title="Spotify track on repeat"
                    />
                    <p className="m-0 border-t border-line pt-4 type-display-label text-ink italic">
                        {spotifyLabel}
                    </p>
                </div>
            </ChapterBody>
        </Chapter>
    );
}
