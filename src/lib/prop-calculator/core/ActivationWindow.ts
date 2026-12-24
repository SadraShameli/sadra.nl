export enum ActivationWindowKind {
    Closes = 'closes',
    Kept = 'kept',
}

export type ActivationWindow =
    | { readonly days: number; readonly kind: ActivationWindowKind.Closes }
    | { readonly kind: ActivationWindowKind.Kept };

export const KEPT_PASS: ActivationWindow = { kind: ActivationWindowKind.Kept };
