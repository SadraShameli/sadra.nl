'use client';

import AutoScroll from 'embla-carousel-auto-scroll';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
    MediaAspect,
    MediaFrame,
} from '~/app/(app)/_components/home/MediaFrame';
import { Button } from '~/components/ui/button';
import {
    Carousel,
    type CarouselApi,
    CarouselContent,
    CarouselItem,
    useCarousel,
} from '~/components/ui/carousel';
import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { type CaptionedPhoto } from '~/lib/site/content';
import { cn } from '~/lib/utilities';

const AUTO_SCROLL_START_DELAY_MS = 150;
const AUTO_SCROLL_SPEED_PX_PER_FRAME = 1.2;

enum PlaybackChoice {
    Pause = 'pause',
    Play = 'play',
}

export function GallerySlider({
    photos,
}: {
    readonly photos: readonly CaptionedPhoto[];
}) {
    const isReducedMotion = useIsReducedMotion();
    const galleryRef = useRef<HTMLDivElement>(null);
    const [api, setApi] = useState<CarouselApi>();
    const [isInView, setIsInView] = useState(false);
    const [choice, setChoice] = useState<null | PlaybackChoice>(null);
    const isPlaying =
        isInView &&
        (choice === null ? !isReducedMotion : choice === PlaybackChoice.Play);
    const autoScroll = useMemo(
        () =>
            AutoScroll({
                playOnInit: false,
                speed: AUTO_SCROLL_SPEED_PX_PER_FRAME,
                startDelay: AUTO_SCROLL_START_DELAY_MS,
                stopOnInteraction: false,
            }),
        [],
    );

    useEffect(() => {
        const gallery = galleryRef.current;
        if (!gallery) return;
        const observer = new IntersectionObserver(([entry]) => {
            setIsInView(entry?.isIntersecting ?? false);
        });
        observer.observe(gallery);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!api) return;
        const updatePlayback = () => {
            if (isPlaying) autoScroll.play();
            else autoScroll.stop();
        };
        updatePlayback();
        api.on('reInit', updatePlayback);
        return () => {
            api.off('reInit', updatePlayback);
            autoScroll.stop();
        };
    }, [api, autoScroll, isPlaying]);

    useEffect(() => {
        if (!api || isReducedMotion) return;
        const bend = () => bendSlides(api);
        bend();
        api.on('scroll', bend);
        api.on('reInit', bend);
        return () => {
            api.off('scroll', bend);
            api.off('reInit', bend);
        };
    }, [api, isReducedMotion]);

    return (
        <Carousel
            aria-label="Personal photo gallery"
            className={cn('app-home__gallery', 'mt-14 w-full lg:mt-20')}
            opts={{
                align: 'start',
                dragFree: true,
                loop: false,
            }}
            plugins={[autoScroll]}
            ref={galleryRef}
            setApi={setApi}
        >
            <CarouselContent className="mx-0 px-[max(1.5rem,calc((100vw-var(--container-site))/2+1.5rem))] py-10">
                {photos.map((photo) => (
                    <CarouselItem
                        className="basis-[78%] pr-5 pl-0 md:basis-[42%] lg:basis-[27%] lg:pr-8"
                        key={photo.caption}
                    >
                        <MediaFrame
                            aspect={MediaAspect.Photo}
                            caption={photo.caption}
                            className="gallery-slide"
                            frameClassName="rounded-none border-0"
                            tag={photo.tag}
                        >
                            <Image
                                alt={photo.alt}
                                className="gallery-slide__photo object-cover"
                                fill
                                placeholder="blur"
                                sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 85vw"
                                src={photo.image}
                            />
                        </MediaFrame>
                    </CarouselItem>
                ))}
            </CarouselContent>
            <div className="mx-auto mt-6 flex w-full max-w-site justify-end px-6">
                <SliderControls
                    isPlaying={isPlaying}
                    onStopPlayback={() => setChoice(PlaybackChoice.Pause)}
                    onTogglePlayback={() =>
                        setChoice(
                            isPlaying
                                ? PlaybackChoice.Pause
                                : PlaybackChoice.Play,
                        )
                    }
                />
            </div>
        </Carousel>
    );
}

function bendSlides(api: NonNullable<CarouselApi>): void {
    const view = api.rootNode().getBoundingClientRect();
    const middle = view.left + view.width / 2;
    const offsets = api.slideNodes().map((slide) => {
        const bounds = slide.getBoundingClientRect();
        return (bounds.left + bounds.width / 2 - middle) / (view.width / 2);
    });
    for (const [index, slide] of api.slideNodes().entries())
        slide.style.setProperty(
            '--slide-offset',
            (offsets[index] ?? 0).toFixed(4),
        );
}

function SliderControls({
    isPlaying,
    onStopPlayback,
    onTogglePlayback,
}: {
    readonly isPlaying: boolean;
    readonly onStopPlayback: () => void;
    readonly onTogglePlayback: () => void;
}) {
    const { api, canScrollNext, canScrollPrev, scrollNext, scrollPrev } =
        useCarousel();

    useEffect(() => {
        if (!api) return;
        const stopAtEnd = () => {
            if (api.scrollProgress() >= 1) onStopPlayback();
        };
        api.on('autoScroll:stop', stopAtEnd);
        api.on('settle', stopAtEnd);
        return () => {
            api.off('autoScroll:stop', stopAtEnd);
            api.off('settle', stopAtEnd);
        };
    }, [api, onStopPlayback]);

    const navigate = (scroll: () => void) => {
        api?.plugins().autoScroll.reset();
        scroll();
    };

    return (
        <div className="flex items-center gap-1 rounded-full border glass p-1.5">
            <Button
                aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
                aria-pressed={isPlaying}
                disabled={!isPlaying && !canScrollNext}
                onClick={onTogglePlayback}
                size="icon-tap"
                type="button"
                variant="capsule"
            >
                {isPlaying ? (
                    <Pause aria-hidden strokeWidth={1.6} />
                ) : (
                    <Play aria-hidden strokeWidth={1.6} />
                )}
            </Button>
            <span aria-hidden className="mx-1 h-6 w-px bg-line" />
            <Button
                aria-label="Previous photo"
                disabled={!canScrollPrev}
                onClick={() => navigate(scrollPrev)}
                size="icon-tap"
                type="button"
                variant="capsule"
            >
                <ArrowLeft aria-hidden strokeWidth={1.6} />
            </Button>
            <Button
                aria-label="Next photo"
                disabled={!canScrollNext}
                onClick={() => navigate(scrollNext)}
                size="icon-tap"
                type="button"
                variant="capsule"
            >
                <ArrowRight aria-hidden strokeWidth={1.6} />
            </Button>
        </div>
    );
}
