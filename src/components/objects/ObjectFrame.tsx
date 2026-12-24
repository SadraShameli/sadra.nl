'use client';

import { type ReactNode, useRef } from 'react';

import { isReducedMotionPreferred } from '~/components/useIsReducedMotion';
import { cn } from '~/lib/utilities';

import type { LetterState } from './LetterState';
import type { ObjectKind } from './ObjectPart';

import { isInMotion, type ObjectMotion, playMotion } from './ObjectMotion';
import { useObjectLean } from './useObjectLean';
import { useRefusalShake } from './useRefusalShake';

export interface ObjectProps {
    readonly className?: string;
    readonly refusals?: number;
}

export interface PoweredObjectProps extends ObjectProps {
    readonly isPowered: boolean;
}

interface ObjectFrameProps extends ObjectProps {
    readonly children: ReactNode;
    readonly hoverMotions: readonly ObjectMotion[];
    readonly isOpen?: boolean;
    readonly isPowered?: boolean;
    readonly kind: ObjectKind;
    readonly state?: LetterState;
}

export function ObjectFrame({
    children,
    className,
    hoverMotions,
    isOpen = false,
    isPowered,
    kind,
    refusals = 0,
    state,
}: ObjectFrameProps) {
    const frame = useRef<HTMLDivElement>(null);
    useObjectLean(frame);
    useRefusalShake(frame, refusals);

    const playHover = () => {
        if (
            !frame.current ||
            isReducedMotionPreferred() ||
            isInMotion(frame.current)
        )
            return;
        for (const motion of hoverMotions) playMotion(frame.current, motion);
    };

    return (
        <div
            aria-hidden
            className={cn('object', className)}
            data-kind={kind}
            data-open={isOpen}
            data-powered={isPowered}
            data-state={state}
            onPointerEnter={playHover}
            ref={frame}
        >
            <div className="object__tilt">
                <svg
                    className="block h-auto w-full overflow-visible"
                    focusable="false"
                    viewBox="0 0 400 400"
                >
                    {children}
                </svg>
            </div>
        </div>
    );
}
