import {
    Chapter,
    ChapterBody,
    ChapterRule,
} from '~/app/(app)/_components/home/chapter/Chapter';
import { ChapterHeading } from '~/app/(app)/_components/home/chapter/ChapterHeading';
import { SectionTone } from '~/app/(app)/_components/SectionShell';
import { homepageContent } from '~/lib/site/content';
import { HomeSectionId } from '~/lib/site/homeSections';

import { GallerySlider } from './GallerySlider';
import { GarageIllustration } from './GarageIllustration';

export function AboutSection() {
    const { gallery, garage, heading, spotifyEmbedUrl, spotifyLabel } =
        homepageContent.about;
    return (
        <Chapter
            className="overflow-clip py-24 lg:py-32"
            id={HomeSectionId.About}
            tone={SectionTone.Ground}
        >
            <ChapterBody className="flex flex-col gap-14 lg:gap-20">
                <ChapterRule id={HomeSectionId.About} />
                <ChapterHeading className="max-w-5xl" heading={heading} />
            </ChapterBody>

            <GallerySlider photos={gallery} />

            <ChapterBody className="mt-20 grid items-end gap-16 lg:mt-32 lg:grid-cols-[1.75fr_1fr]">
                <figure className="m-0 flex flex-col gap-5">
                    <GarageIllustration label={garage.alt} />
                    <figcaption className="flex items-baseline justify-between gap-6 border-t border-line pt-4">
                        <span className="type-display-title text-ink italic">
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
                    <p className="m-0 border-t border-line pt-4 type-display-title text-ink italic">
                        {spotifyLabel}
                    </p>
                </div>
            </ChapterBody>
        </Chapter>
    );
}
