import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PlaybackTimeline } from '~/app/[locale]/(app)/_components/Recording/PlaybackTimeline';

const DURATION = 60;
const FRAME_MS = 16;

function ignoreTimeChange(): void {
    return;
}

describe('PlaybackTimeline', () => {
    let container: HTMLDivElement;
    let root: Root;
    let frames: Map<number, FrameRequestCallback>;
    let now: number;
    const audio = { current: document.createElement('audio') };

    function show(time: number, isPlaying = false): void {
        act(() => {
            root.render(
                <PlaybackTimeline
                    audio={audio}
                    duration={DURATION}
                    hasRecordings
                    isPlaying={isPlaying}
                    onTimeChange={ignoreTimeChange}
                    time={time}
                />,
            );
        });
    }

    function runFrame(): void {
        now += FRAME_MS;
        const due = frames.values().toArray();
        frames.clear();
        act(() => {
            for (const callback of due) callback(now);
        });
    }

    function playhead(): number {
        const waveform = container.querySelector<HTMLElement>('.waveform');
        return Number(waveform?.style.getPropertyValue('--playhead'));
    }

    beforeEach(() => {
        now = 0;
        frames = new Map();
        let handle = 0;
        vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => {
            handle += 1;
            frames.set(handle, run);
            return handle;
        });
        vi.stubGlobal('cancelAnimationFrame', (id: number) => {
            frames.delete(id);
        });
        vi.stubGlobal(
            'matchMedia',
            vi.fn(() => ({
                addEventListener: vi.fn(),
                matches: false,
                removeEventListener: vi.fn(),
            })),
        );
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    it('glides the playhead to a new position and then stops', () => {
        show(0);
        const start = playhead();
        show(30);
        runFrame();
        runFrame();
        const early = playhead();
        for (let frame = 0; frame < 120; frame += 1) runFrame();
        const end = playhead();
        expect(early).toBeGreaterThan(start);
        expect(early).toBeLessThan(end);
        expect(end).toBeCloseTo(36);
        expect(frames.size).toBe(0);
    });

    it('moves between the slow time updates of the audio element', () => {
        show(0, true);
        const positions = [0.1, 0.2, 0.3].map((time) => {
            audio.current.currentTime = time;
            runFrame();
            runFrame();
            return playhead();
        });
        expect(positions).toEqual(
            positions.toSorted((left, right) => left - right),
        );
        expect(new Set(positions).size).toBe(positions.length);
    });

    it('keeps moving in the frame after the audio element reports its time', () => {
        show(0, true);
        audio.current.currentTime = 1;
        runFrame();
        runFrame();
        const before = playhead();
        show(1, true);
        runFrame();
        expect(playhead()).toBeGreaterThan(before);
    });
});
