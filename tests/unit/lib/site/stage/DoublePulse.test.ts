import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DoublePulse } from '~/lib/site/stage/DoublePulse';

const SIGNALED = 37_145;
const SIXTY = 1000 / 60;

function createContext(millisecondsPerDraw = () => 1): WebGL2RenderingContext {
    const finished = new Map<object, number>();
    let busyUntil = 0;
    const context: Partial<WebGL2RenderingContext> = {
        deleteSync: vi.fn(),
        fenceSync: () => {
            const fence = {};
            busyUntil =
                Math.max(busyUntil, performance.now()) + millisecondsPerDraw();
            finished.set(fence, busyUntil);
            return fence;
        },
        flush: vi.fn(),
        getSyncParameter: (fence: WebGLSync) =>
            (finished.get(fence) ?? 0) <= performance.now() ? SIGNALED : 0,
        SIGNALED,
    };
    return context as WebGL2RenderingContext;
}

function play(
    pulse: DoublePulse,
    beats: number,
    gap = SIXTY,
    startsAt = 0,
): void {
    for (let beat = 0; beat < beats; beat++) {
        pulse.beat(startsAt + beat * gap);
        vi.advanceTimersByTime(gap);
    }
}

describe('DoublePulse', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('draws twice for every beat of the page, evenly spaced', () => {
        const pulse = new DoublePulse();
        const times: number[] = [];
        pulse.start(createContext(), (time) => {
            times.push(time);
        });
        play(pulse, 30);
        expect(times).toHaveLength(60);
        for (const [index, time] of times.entries())
            expect(time).toBeCloseTo((index * SIXTY) / 2);
    });

    it('keeps drawing while the page is too busy to send beats', () => {
        const pulse = new DoublePulse();
        const draw = vi.fn();
        pulse.start(createContext(), draw);
        play(pulse, 10);
        draw.mockClear();
        vi.advanceTimersByTime(200);
        expect(draw.mock.calls.length).toBeGreaterThan(14);
    });

    it('draws once per beat when the page runs slower or faster by itself', () => {
        for (const gap of [1000 / 30, 1000 / 120]) {
            const pulse = new DoublePulse();
            const draw = vi.fn();
            pulse.start(createContext(), draw);
            play(pulse, 60, gap);
            draw.mockClear();
            play(pulse, 60, gap, 60 * gap);
            expect(draw).toHaveBeenCalledTimes(60);
            pulse.stop();
        }
    });

    it('falls back to one steady draw per beat when the phone cannot keep up', () => {
        const pulse = new DoublePulse();
        const draw = vi.fn();
        let isSlow = true;
        const context = createContext(() => (isSlow ? 13 : 1));
        pulse.start(context, draw);
        play(pulse, 120);
        isSlow = false;
        draw.mockClear();
        play(pulse, 60, SIXTY, 120 * SIXTY);
        expect(draw).toHaveBeenCalledTimes(60);

        pulse.stop();
        pulse.start(context, draw);
        draw.mockClear();
        play(pulse, 30, SIXTY, 200 * SIXTY);
        expect(draw).toHaveBeenCalledTimes(60);
    });

    it('stops drawing at once', () => {
        const pulse = new DoublePulse();
        const draw = vi.fn();
        pulse.start(createContext(), draw);
        play(pulse, 5);
        pulse.stop();
        draw.mockClear();
        play(pulse, 5);
        expect(draw).not.toHaveBeenCalled();
    });
});
