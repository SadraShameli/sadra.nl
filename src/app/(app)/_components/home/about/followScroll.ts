import { hasFinePointer } from '~/lib/site/finePointer';
import { PhotoTrail, type TrailStop } from '~/lib/site/PhotoTrail';
import { TurningScroll } from '~/lib/site/TurningScroll';

export interface PlacedPhoto {
    readonly center: number;
    readonly photo: HTMLElement;
}

interface PhotoStripParts {
    readonly photos: readonly PlacedPhoto[];
    readonly pinned: HTMLElement;
    readonly section: HTMLElement;
    readonly strip: HTMLElement;
}

export function canFollowScroll(): boolean {
    return 'ViewTimeline' in window && !hasFinePointer();
}

export function followScroll({
    photos,
    pinned,
    section,
    strip,
}: PhotoStripParts): () => void {
    const width = document.documentElement.clientWidth;
    const height = pinned.offsetHeight;
    const scroll = new TurningScroll(
        section.offsetHeight - height,
        width,
        height,
    );
    const trail = new PhotoTrail(scroll, width);
    const [first, last] = scroll.bends;
    const crossing = (scrolled: number) =>
        `exit-crossing ${((scrolled / section.offsetHeight) * 100).toFixed(4)}%`;
    const timing: KeyframeAnimationOptions = {
        fill: 'both',
        rangeEnd: crossing(last.to),
        rangeStart: crossing(first.from),
        timeline: new ViewTimeline({ inset: '0px', subject: section }),
    };
    const follow = (
        element: HTMLElement,
        stops: readonly TrailStop[],
        transformAt: (value: number) => string,
    ) =>
        element.animate(
            stops.map(({ offset, value }) => ({
                offset,
                transform: transformAt(value),
            })),
            timing,
        );
    const animations = [
        follow(
            pinned,
            trail.settle(),
            (value) => `translate3d(0, ${value.toFixed(2)}px, 0)`,
        ),
        follow(
            strip,
            trail.sideways(),
            (value) => `translate3d(${(-value).toFixed(2)}px, 0, 0)`,
        ),
        ...photos.flatMap(({ center, photo }) => {
            const image = photo.querySelector<HTMLElement>(
                '.photo-strip__image',
            );
            return image === null
                ? []
                : follow(
                      image,
                      trail.drift(center),
                      (value) => `translate3d(${value.toFixed(3)}%, 0, 0)`,
                  );
        }),
    ];
    return () => {
        for (const animation of animations) animation.cancel();
    };
}
