'use client';

import {
    motion,
    type MotionStyle,
    useMotionTemplate,
    useScroll,
    useTransform,
} from 'framer-motion';
import { type CSSProperties, useRef } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { type EmphasisHeading } from '~/lib/site/content';
import { DecorativeSeries } from '~/lib/site/DecorativeSeries';

import { EmphasisTitle } from './EmphasisTitle';

const BANDS = new DecorativeSeries(29)
    .waveform(13)
    .map((height, index, bands) => ({
        bottom: 100 - ((index + 1) / bands.length) * 100,
        push: (index % 2 === 0 ? 1 : -1) * (height / 100),
        top: (index / bands.length) * 100,
    }));

export function NoiseHeading({
    heading,
}: {
    readonly heading: EmphasisHeading;
}) {
    const reference = useRef<HTMLHeadingElement>(null);
    const isReducedMotion = useIsReducedMotion();
    const { scrollYProgress } = useScroll({
        offset: ['start 0.98', 'start 0.32'],
        target: reference,
    });
    const noise = useTransform(scrollYProgress, [0, 0.55, 1], [0.62, 0.2, 0]);
    const shift = useMotionTemplate`${noise}em`;

    return (
        <h2
            className="app-home__heading relative m-0 type-display-chapter text-ink"
            ref={reference}
        >
            <span className={isReducedMotion ? 'block pb-[0.2em]' : 'sr-only'}>
                <EmphasisTitle heading={heading} />
            </span>
            {isReducedMotion ? null : (
                <motion.span
                    aria-hidden
                    className="grid"
                    style={{ '--noise': shift } as MotionStyle}
                >
                    {BANDS.map(({ bottom, push, top }, index) => (
                        <span
                            className="noise-band"
                            key={index}
                            style={
                                {
                                    '--band-bottom': `${String(bottom)}%`,
                                    '--band-push': push,
                                    '--band-top': `${String(top)}%`,
                                } as CSSProperties
                            }
                        >
                            <EmphasisTitle heading={heading} />
                        </span>
                    ))}
                </motion.span>
            )}
        </h2>
    );
}
