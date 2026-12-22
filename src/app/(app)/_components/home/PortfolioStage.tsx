'use client';

import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { type ReactNode, useRef } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';

const STAGE_SPRING = { damping: 30, mass: 0.5, stiffness: 140 };

export function PortfolioStage({ children }: { readonly children: ReactNode }) {
    const stage = useRef<HTMLDivElement>(null);
    const isReducedMotion = useIsReducedMotion();
    const { scrollYProgress } = useScroll({
        offset: ['start end', 'end start'],
        target: stage,
    });
    const progress = useSpring(scrollYProgress, STAGE_SPRING);
    const rotateX = useTransform(progress, [0, 0.38], [34, 0]);
    const rotateZ = useTransform(progress, [0, 0.38], [-5, 0]);
    const scale = useTransform(progress, [0, 0.38], [0.74, 1]);
    const drift = useTransform(progress, [0, 1], ['-7%', '7%']);

    return (
        <div className="perspective-[1400px]" ref={stage}>
            <motion.div
                className="relative origin-top overflow-hidden bg-surface-raised"
                style={
                    isReducedMotion ? undefined : { rotateX, rotateZ, scale }
                }
            >
                <motion.div
                    className="relative aspect-4/3 md:aspect-video"
                    style={isReducedMotion ? undefined : { y: drift }}
                >
                    {children}
                </motion.div>
            </motion.div>
        </div>
    );
}
