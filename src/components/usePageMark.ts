import { useLayoutEffect } from 'react';

export enum PageMark {
    OwnScrollbar = 'ownScrollbar',
    SectionRail = 'sectionRail',
}

export function usePageMark(mark: PageMark): void {
    useLayoutEffect(() => {
        const { dataset } = document.documentElement;
        dataset[mark] = 'true';
        return () => {
            dataset[mark] = 'false';
        };
    }, [mark]);
}
