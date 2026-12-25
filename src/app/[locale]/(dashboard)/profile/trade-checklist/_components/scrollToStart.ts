const TOPBAR_CLEARANCE = 80;

export function scrollToStart(element: HTMLElement | null): void {
    if (element === null) return;
    if (element.getBoundingClientRect().top < TOPBAR_CLEARANCE)
        element.scrollIntoView({ block: 'start' });
}
