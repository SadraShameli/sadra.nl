import { Fragment } from 'react';

import { type EmphasisHeading } from '~/lib/site/content';

import { RevealWord } from './RevealWord';

interface HeadingWord {
    readonly isEmphasis: boolean;
    readonly text: string;
}

export function HeadingWords({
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
