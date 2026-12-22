const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

export function hasFinePointer(): boolean {
    return window.matchMedia(FINE_POINTER_QUERY).matches;
}
