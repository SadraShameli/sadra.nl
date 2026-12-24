'use client';

import { type RefObject, useEffect } from 'react';

export function useObjectLean(frame: RefObject<HTMLElement | null>): void {
    useEffect(() => {
        const lean = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') return;
            const style = frame.current?.style;
            style?.setProperty(
                '--object-lean-x',
                String((event.clientX / window.innerWidth) * 2 - 1),
            );
            style?.setProperty(
                '--object-lean-y',
                String((event.clientY / window.innerHeight) * 2 - 1),
            );
        };
        window.addEventListener('pointermove', lean, { passive: true });
        return () => window.removeEventListener('pointermove', lean);
    }, [frame]);
}
