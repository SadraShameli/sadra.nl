'use client';

import { type RefObject, useEffect, useState } from 'react';

const EDGE_TOLERANCE_PX = 1;

export const MORE_BELOW_CLASS =
    'mask-b-from-[calc(100%-2.5rem)] mask-b-to-100%';

export function useHasMoreBelow(
    reference: RefObject<HTMLElement | null>,
    isShown = true,
): boolean {
    const [hasMore, setHasMore] = useState(false);
    useEffect(() => {
        const list = reference.current;
        if (list === null || !isShown) return;
        const measure = () => setHasMore(isContentBelow(list));
        measure();
        list.addEventListener('scroll', measure, { passive: true });
        const observer = new ResizeObserver(measure);
        observer.observe(list);
        for (const child of list.children) observer.observe(child);
        const children = new MutationObserver(() => {
            for (const child of list.children) observer.observe(child);
            measure();
        });
        children.observe(list, { childList: true });
        return () => {
            list.removeEventListener('scroll', measure);
            observer.disconnect();
            children.disconnect();
        };
    }, [isShown, reference]);
    return hasMore;
}

function isContentBelow(list: HTMLElement): boolean {
    return (
        list.scrollTop + list.clientHeight <
        list.scrollHeight - EDGE_TOLERANCE_PX
    );
}
