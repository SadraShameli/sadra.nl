'use client';

import { Fragment, useRef } from 'react';

import { type EmphasisHeading } from '~/lib/site/content';
import { cn } from '~/lib/utilities';

import { RevealWord } from './RevealWord';
import { useTitleReveal } from './useTitleReveal';

interface HeadingWord {
    readonly isEmphasis: boolean;
    readonly text: string;
}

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
            <ChapterHeadingWords heading={heading} />
        </h2>
    );
}

function ChapterHeadingWords({
    heading,
}: {
    readonly heading: EmphasisHeading;
}) {
    const { stacked } = heading;
    return headingWords(heading).map(({ isEmphasis, text }, index, words) => {
        const previous = words[index - 1];
        const startsEmphasis =
            isEmphasis && previous !== undefined && !previous.isEmphasis;
        return (
            <Fragment key={index}>
                {index === 0 ? null : startsEmphasis && stacked ? <br /> : ' '}
                <RevealWord index={index} isEmphasis={isEmphasis}>
                    {isEmphasis ? <em className="text-camel">{text}</em> : text}
                </RevealWord>
            </Fragment>
        );
    });
}

function headingWords(heading: EmphasisHeading): HeadingWord[] {
    const { after, before, emphasis } = heading;
    return [
        { isEmphasis: false, text: before },
        { isEmphasis: true, text: emphasis },
        { isEmphasis: false, text: after },
    ].flatMap(({ isEmphasis, text }) =>
        (text ?? '')
            .split(' ')
            .filter((word) => word !== '')
            .map((word) => ({ isEmphasis, text: word })),
    );
}
