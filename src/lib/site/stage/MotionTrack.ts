export type MotionKeyframe<Channel extends string> = Readonly<
    Record<Channel, number>
> & { readonly at: number };

export type MotionPose<Channel extends string> = Record<Channel, number>;

export class EmptyMotionTrackError extends Error {
    constructor() {
        super('A motion track needs at least one keyframe');
        this.name = 'EmptyMotionTrackError';
    }
}

export class MotionTrack<Channel extends string> {
    private readonly first: MotionKeyframe<Channel>;
    private readonly keyframes: readonly MotionKeyframe<Channel>[];

    constructor(
        private readonly channels: readonly Channel[],
        keyframes: readonly MotionKeyframe<Channel>[],
    ) {
        this.keyframes = keyframes.toSorted(
            (left, right) => left.at - right.at,
        );
        const [first] = this.keyframes;
        if (first === undefined) throw new EmptyMotionTrackError();
        this.first = first;
    }

    sample(progress: number): MotionPose<Channel> {
        let before = this.first;
        let after = this.first;
        for (const keyframe of this.keyframes) {
            after = keyframe;
            if (keyframe.at >= progress) break;
            before = keyframe;
        }
        const span = after.at - before.at;
        const share =
            span <= 0 ? 1 : easeInOut(clampUnit((progress - before.at) / span));
        const pose: Partial<MotionPose<Channel>> = {};
        for (const channel of this.channels)
            pose[channel] = mix(before[channel], after[channel], share);
        return pose as MotionPose<Channel>;
    }
}

export function clampUnit(value: number): number {
    return Math.min(1, Math.max(0, value));
}

export function damp(
    current: number,
    target: number,
    rate: number,
    deltaSeconds: number,
): number {
    return mix(target, current, Math.exp(-rate * deltaSeconds));
}

export function easeInOut(share: number): number {
    return share * share * share * (share * (share * 6 - 15) + 10);
}

export function easeOutExpo(share: number): number {
    return share >= 1 ? 1 : 1 - 2 ** (-10 * share);
}

export function mix(from: number, to: number, share: number): number {
    return from + (to - from) * share;
}
