import { ObjectPart } from './ObjectPart';

export enum ObjectEasing {
    Out = 'cubic-bezier(0.16, 1, 0.3, 1)',
    Soft = 'cubic-bezier(0.45, 0, 0.15, 1)',
}

export interface ObjectMotion {
    readonly keyframes: Keyframe[];
    readonly part: ObjectPart;
    readonly timing: KeyframeAnimationOptions;
}

export const REFUSAL_MOTION: ObjectMotion = {
    keyframes: [0, -9, 8, -6, 4, 0].map((x) => ({ translate: `${x}px 0` })),
    part: ObjectPart.Body,
    timing: { delay: 60, duration: 420 },
};

export function isInMotion(frame: Element): boolean {
    return frame
        .getAnimations({ subtree: true })
        .some(
            (animation) =>
                animation.playState === 'running' &&
                animation.timeline === frame.ownerDocument.timeline &&
                !(animation instanceof CSSTransition),
        );
}

export function playMotion(
    frame: Element,
    { keyframes, part, timing }: ObjectMotion,
): void {
    frame
        .querySelector(`:scope [data-part="${CSS.escape(part)}"]`)
        ?.animate(keyframes, timing);
}
