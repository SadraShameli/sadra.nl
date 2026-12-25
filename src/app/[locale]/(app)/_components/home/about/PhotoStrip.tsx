'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { type CSSProperties, type ReactNode, useRef } from 'react';

import { type GalleryPhoto } from '~/lib/site/content';
import { cn } from '~/lib/utilities';

import { usePhotoStrip } from './usePhotoStrip';

export function PhotoStrip({
    children,
    photos,
}: {
    readonly children: ReactNode;
    readonly photos: readonly GalleryPhoto[];
}) {
    const t = useTranslations('site.home');
    const track = useRef<HTMLDivElement>(null);
    const view = useRef<HTMLDivElement>(null);
    const row = useRef<HTMLUListElement>(null);
    usePhotoStrip(track, view, row);
    const wideCount = photos.filter(isWide).length;

    return (
        <div
            className="app-home__gallery photo-strip"
            ref={track}
            style={
                {
                    '--tall-photos': photos.length - wideCount,
                    '--wide-photos': wideCount,
                } as CSSProperties
            }
        >
            <div className="photo-strip__view" ref={view}>
                {children}
                <ul
                    aria-label={t('gallery')}
                    className="photo-strip__row"
                    ref={row}
                >
                    {photos.map((photo) => (
                        <li
                            className={cn(
                                'photo-strip__photo',
                                isWide(photo) && 'photo-strip__photo--wide',
                            )}
                            key={photo.id}
                        >
                            <figure className="m-0 flex flex-col gap-3">
                                <div className="photo-strip__frame">
                                    <Image
                                        alt={t(`photos.${photo.id}.alt`)}
                                        className="photo-strip__image"
                                        draggable={false}
                                        placeholder="blur"
                                        sizes="(min-width: 768px) 50vw, 105vw"
                                        src={photo.image}
                                    />
                                </div>
                                <figcaption className="flex items-baseline justify-between gap-3">
                                    <span className="type-display-caption text-ink">
                                        {t(`photos.${photo.id}.caption`)}
                                    </span>
                                    {photo.placeKey === undefined ? null : (
                                        <span className="type-micro tracking-[0.18em] text-ink-muted">
                                            {t(photo.placeKey)}
                                        </span>
                                    )}
                                </figcaption>
                            </figure>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

function isWide({ image }: GalleryPhoto): boolean {
    return image.width > image.height;
}
