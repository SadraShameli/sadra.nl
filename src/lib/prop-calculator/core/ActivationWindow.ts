export enum ActivationWindowKind {
    AtLeast = 'at-least',
    Closes = 'closes',
    Kept = 'kept',
}

export type ActivationWindow = KeptWindow | TimedActivationWindow;

export interface TimedActivationWindow {
    readonly days: number;
    readonly kind: ActivationWindowKind.AtLeast | ActivationWindowKind.Closes;
}

interface KeptWindow {
    readonly kind: ActivationWindowKind.Kept;
}

export const KEPT_PASS: ActivationWindow = { kind: ActivationWindowKind.Kept };

export function timedWindowOf(
    window: ActivationWindow | null,
): null | TimedActivationWindow {
    return window === null || window.kind === ActivationWindowKind.Kept
        ? null
        : window;
}
