import { type CSSProperties } from 'react';

import { type HeroMode, homepageContent } from '~/lib/site/content';
import { cn } from '~/lib/utilities';

export function HeroLetters({ mode }: { readonly mode: HeroMode }) {
    const { punctuation, word } = homepageContent.hero.modes[mode];
    const letters = Array.from(word);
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
                            } as CSSProperties
                        }
                    >
                        <span
                            className={cn(
                                'hero-letter__glyph',
                                index === letters.length && 'text-camel',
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
