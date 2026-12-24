'use client';

import { useRef } from 'react';

import { HeadingWords } from '~/components/HeadingWords';
import { type EmphasisHeading } from '~/lib/site/content';
import { cn } from '~/lib/utilities';

import { useTitleReveal } from './useTitleReveal';

export function ChapterHeading({
    className,
    heading,
}: {
    readonly className?: string;
    readonly heading: EmphasisHeading;
}) {
    const reference = useRef<HTMLHeadingElement>(null);
    useTitleReveal(reference);
    return (
        <h2
            className={cn(
                'app-home__heading chapter-heading m-0 type-display-chapter text-ink',
                className,
            )}
            ref={reference}
        >
            <HeadingWords heading={heading} />
        </h2>
    );
}
