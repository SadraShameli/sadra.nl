'use client';

import { type ReactNode, useRef } from 'react';

import { useReveal } from './chapter/useReveal';

export function ConsoleRise({ children }: { readonly children: ReactNode }) {
    const reference = useRef<HTMLDivElement>(null);
    useReveal(reference);
    return (
        <div className="console-rise" ref={reference}>
            <div className="console-rise__panel">{children}</div>
        </div>
    );
}
