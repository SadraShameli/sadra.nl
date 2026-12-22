import { clampUnit, mix } from '~/lib/site/stage/MotionTrack';

const LEAD_IN_RADIUS = 1.52;
const LEAD_OUT_RADIUS = 0.74;
const SECONDS_PER_TURN = 1.8;
const FULL_TURN = Math.PI * 2;

export const ARM_LENGTH = 2.8;
export const ARM_PIVOT = { x: 1.85, y: 1.15 } as const;
export const LABEL_RADIUS = 0.56;
export const RECORD_RADIUS = 1.66;
export const SPINDLE = { x: -0.62, y: 0 } as const;
export const SPIN_RADIANS_PER_SECOND = FULL_TURN / SECONDS_PER_TURN;

const PIVOT_X = ARM_PIVOT.x - SPINDLE.x;
const PIVOT_Y = ARM_PIVOT.y - SPINDLE.y;
const PIVOT_DISTANCE = Math.hypot(PIVOT_X, PIVOT_Y);

export const ARM_REST_YAW = (-6 * Math.PI) / 180;

export function armYawAt(radius: number): number {
    const opening = Math.acos(
        (PIVOT_DISTANCE ** 2 + ARM_LENGTH ** 2 - radius ** 2) /
            (2 * PIVOT_DISTANCE * ARM_LENGTH),
    );
    return Math.atan2(PIVOT_Y, PIVOT_X) + opening - Math.PI / 2;
}

export function grooveRadius(share: number): number {
    return mix(LEAD_IN_RADIUS, LEAD_OUT_RADIUS, clampUnit(share));
}

export function shareAtRadius(radius: number): number {
    return clampUnit(
        (LEAD_IN_RADIUS - radius) / (LEAD_IN_RADIUS - LEAD_OUT_RADIUS),
    );
}

export function shortestTurn(from: number, to: number): number {
    const turn = (to - from) % FULL_TURN;
    if (turn > Math.PI) return turn - FULL_TURN;
    return turn < -Math.PI ? turn + FULL_TURN : turn;
}

export function stylusAt(yaw: number): {
    readonly x: number;
    readonly y: number;
} {
    return {
        x: ARM_PIVOT.x + Math.sin(yaw) * ARM_LENGTH - SPINDLE.x,
        y: ARM_PIVOT.y - Math.cos(yaw) * ARM_LENGTH - SPINDLE.y,
    };
}
