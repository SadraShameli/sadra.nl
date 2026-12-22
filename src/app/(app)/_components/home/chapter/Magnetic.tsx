'use client';

import { motion, useSpring } from 'framer-motion';
import { type PointerEvent, type ReactNode } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { cn } from '~/lib/utilities';

const PULL = 0.32;
const SPRING = { damping: 14, mass: 0.5, stiffness: 190 };

export function Magnetic({
    children,
    className,
}: {
    readonly children: ReactNode;
    readonly className?: string;
}) {
    const isReducedMotion = useIsReducedMotion();
    const x = useSpring(0, SPRING);
    const y = useSpring(0, SPRING);
    const attract = (event: PointerEvent<HTMLElement>) => {
        if (isReducedMotion || event.pointerType !== 'mouse') return;
        const bounds = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - bounds.left - bounds.width / 2) * PULL);
        y.set((event.clientY - bounds.top - bounds.height / 2) * PULL);
    };
    const release = () => {
        x.set(0);
        y.set(0);
    };
    return (
        <span
            className={cn('-m-3 inline-block w-fit p-3', className)}
            onPointerLeave={release}
            onPointerMove={attract}
        >
            <motion.span className="inline-block" style={{ x, y }}>
                {children}
            </motion.span>
        </span>
    );
}
