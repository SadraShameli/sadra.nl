import { type MouseEvent } from 'react';

export function clickedLink(
    event: MouseEvent<HTMLElement>,
): HTMLAnchorElement | null {
    const opensElsewhere =
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
    if (opensElsewhere || !(event.target instanceof Element)) return null;
    return event.target.closest('a');
}

export function returnToSection({ hash, href }: HTMLAnchorElement): void {
    if (hash === '' || href !== window.location.href) return;
    document.querySelector(hash)?.scrollIntoView();
}
