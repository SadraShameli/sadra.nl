import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    DeckStatus,
    type PlaybackReport,
    RecordDeck,
} from '~/lib/site/record/RecordDeck';

const DURATION_MS = 30_000;

function report(
    positionMs: number,
    change: Partial<PlaybackReport> = {},
): PlaybackReport {
    return {
        durationMs: DURATION_MS,
        isBuffering: false,
        isPaused: false,
        positionMs,
        ...change,
    };
}

describe('RecordDeck', () => {
    let now = 0;
    const player = {
        pause: vi.fn<() => void>(),
        play: vi.fn<() => void>(),
        restart: vi.fn<() => void>(),
        resume: vi.fn<() => void>(),
        seek: vi.fn<(seconds: number) => void>(),
    };

    function connected(): RecordDeck {
        const deck = new RecordDeck(() => now);
        deck.connect(player);
        return deck;
    }

    function playingAt(positionMs: number): RecordDeck {
        const deck = connected();
        deck.toggle();
        now += 3000;
        deck.report(report(positionMs));
        vi.clearAllMocks();
        return deck;
    }

    beforeEach(() => {
        now = 0;
        vi.useFakeTimers();
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('does nothing until the music is connected', () => {
        const deck = new RecordDeck(() => now);
        deck.toggle();
        deck.playFrom(0.5);
        expect(deck.isPlaying).toBe(false);
        expect(deck.getSnapshot().status).toBe(DeckStatus.Connecting);
    });

    it('plays the first time, then pauses and resumes', () => {
        const deck = connected();
        deck.toggle();
        expect(player.play).toHaveBeenCalledOnce();
        now += 3000;
        deck.report(report(1000));
        deck.toggle();
        expect(player.pause).toHaveBeenCalledOnce();
        expect(deck.isPlaying).toBe(false);
        deck.toggle();
        expect(player.resume).toHaveBeenCalledOnce();
        expect(deck.isPlaying).toBe(true);
    });

    it('moves the needle on between two reports', () => {
        const deck = playingAt(6000);
        now += 500;
        expect(deck.seconds).toBeCloseTo(6.5);
        expect(deck.share).toBeCloseTo(6.5 / 30);
    });

    it('ignores a late report from before the needle was moved', () => {
        const deck = playingAt(3000);
        deck.playFrom(0.5);
        expect(player.seek).toHaveBeenCalledWith(14);
        deck.report(report(3100));
        expect(deck.getSnapshot().positionSeconds).toBe(14);
        deck.report(report(14_800));
        expect(deck.getSnapshot().positionSeconds).toBeCloseTo(14.8);
    });

    it('goes quiet while the record is held and plays on from the new place', () => {
        const deck = playingAt(10_000);
        deck.hold(12.4);
        deck.hold(15.7);
        expect(player.pause).toHaveBeenCalledOnce();
        deck.report(report(10_200, { isPaused: true }));
        expect(deck.seconds).toBe(15.7);
        deck.release();
        expect(player.seek).toHaveBeenCalledExactlyOnceWith(15);
        expect(player.resume).toHaveBeenCalledOnce();
    });

    it('moves a stopped record without starting it', () => {
        const deck = playingAt(10_000);
        deck.toggle();
        deck.hold(20);
        deck.release();
        expect(player.seek).toHaveBeenCalledWith(20);
        expect(player.resume).not.toHaveBeenCalled();
        expect(deck.isPlaying).toBe(false);
        expect(deck.getSnapshot().positionSeconds).toBe(20);
    });

    it('starts over once at the end while repeat is on', () => {
        const deck = playingAt(28_900);
        deck.report(report(DURATION_MS));
        deck.report(report(DURATION_MS));
        expect(player.restart).toHaveBeenCalledOnce();
        expect(deck.isPlaying).toBe(true);
    });

    it('stops at the end without repeat and plays from the start after that', () => {
        const deck = playingAt(28_900);
        deck.toggleRepeat();
        deck.report(report(DURATION_MS));
        expect(deck.isPlaying).toBe(false);
        expect(player.restart).not.toHaveBeenCalled();
        deck.toggle();
        expect(player.restart).toHaveBeenCalledOnce();
    });

    it('stops when the arm is taken off and starts over after that', () => {
        const deck = playingAt(10_000);
        deck.park();
        expect(player.pause).toHaveBeenCalledOnce();
        expect(deck.isArmParked).toBe(true);
        expect(deck.isPlaying).toBe(false);
        deck.toggle();
        expect(deck.isArmParked).toBe(false);
        expect(player.restart).toHaveBeenCalledOnce();
        expect(player.resume).not.toHaveBeenCalled();
    });

    it('stops showing playback when the player never starts', () => {
        const deck = connected();
        deck.toggle();
        expect(deck.isPlaying).toBe(true);
        vi.advanceTimersByTime(7000);
        expect(deck.isPlaying).toBe(false);
    });
});
