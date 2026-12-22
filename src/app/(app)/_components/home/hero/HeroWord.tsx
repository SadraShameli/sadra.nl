import { type CSSProperties } from 'react';

import { type HeroMode, homepageContent } from '~/lib/site/content';
import { cn } from '~/lib/utilities';

export function HeroLetters({ mode }: { readonly mode: HeroMode }) {
    const { punctuation, word } = homepageContent.hero.modes[mode];
    const letters = Array.from(word);
    const middle = letters.length / 2;
    return (
        <>
            <span className="sr-only">
                {word}
                {punctuation}
            </span>
            <span aria-hidden className="hero-letters">
                {[...letters, punctuation].map((letter, index) => (
                    <span
                        className="hero-letter"
                        key={index}
                        style={
                            {
                                '--letter-index': index,
                                '--letter-offset': index - middle,
                            } as CSSProperties
                        }
                    >
                        <span
                            className={cn(
                                'hero-letter__glyph',
                                index === letters.length &&
                                    'text-camel [-webkit-text-stroke:0]',
                            )}
                        >
                            {letter}
                        </span>
                    </span>
                ))}
            </span>
        </>
    );
}
