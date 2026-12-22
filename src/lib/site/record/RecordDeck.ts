import { clampUnit } from '~/lib/site/stage/MotionTrack';

const MS_PER_SECOND = 1000;
const SETTLE_MS = 1500;
const UNCONFIRMED_PLAY_MS = 6000;
const SETTLE_SECONDS = 2;
const END_TOLERANCE_SECONDS = 0.05;

export enum DeckStatus {
    Connecting = 'connecting',
    Ready = 'ready',
    Unavailable = 'unavailable',
}

export interface DeckSnapshot {
    readonly durationSeconds: null | number;
    readonly isPlaying: boolean;
    readonly isRepeating: boolean;
    readonly positionSeconds: number;
    readonly status: DeckStatus;
}

export interface PlaybackReport {
    readonly durationMs: number;
    readonly isBuffering: boolean;
    readonly isPaused: boolean;
    readonly positionMs: number;
}

export interface RecordPlayer {
    readonly pause: () => void;
    readonly play: () => void;
    readonly restart: () => void;
    readonly resume: () => void;
    readonly seek: (seconds: number) => void;
}

interface Expectation {
    readonly isPlaying: boolean;
    readonly seconds: number;
    readonly until: number;
}

export const INITIAL_DECK: DeckSnapshot = {
    durationSeconds: null,
    isPlaying: false,
    isRepeating: true,
    positionSeconds: 0,
    status: DeckStatus.Connecting,
};

export class RecordDeck {
    private expectation: Expectation | null = null;
    private held: null | number = null;
    private isBuffering = false;
    private isFinished = false;
    private isParked = false;
    private readonly listeners = new Set<() => void>();
    private player: null | RecordPlayer = null;
    private reportedAt = 0;
    private snapshot = INITIAL_DECK;
    private started = false;
    private unconfirmedPlay: ReturnType<typeof setTimeout> | undefined;

    readonly getSnapshot = (): DeckSnapshot => this.snapshot;

    readonly subscribe = (listener: () => void): (() => void) => {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    };

    constructor(private readonly now: () => number = () => performance.now()) {}

    private command(isPlaying: boolean, seconds: number): void {
        clearTimeout(this.unconfirmedPlay);
        this.expectation = {
            isPlaying,
            seconds,
            until: this.now() + SETTLE_MS,
        };
        this.reportedAt = this.now();
        this.isFinished = false;
        if (isPlaying) {
            this.started = true;
            this.isParked = false;
            this.isBuffering = true;
            this.unconfirmedPlay = setTimeout(
                () => this.publish({ isPlaying: false }),
                UNCONFIRMED_PLAY_MS,
            );
        }
        this.publish({ isPlaying, positionSeconds: seconds });
    }

    private isStale(isPaused: boolean, seconds: number): boolean {
        const expected = this.expectation;
        if (expected === null) return false;
        const isSettled =
            isPaused !== expected.isPlaying &&
            Math.abs(seconds - expected.seconds) <= SETTLE_SECONDS;
        if (!isSettled && this.now() < expected.until) return true;
        this.expectation = null;
        return false;
    }

    private publish(change: Partial<DeckSnapshot>): void {
        this.snapshot = { ...this.snapshot, ...change };
        for (const listener of this.listeners) listener();
    }

    get hasStarted(): boolean {
        return this.started;
    }

    get isArmParked(): boolean {
        return this.isParked;
    }

    get isHeld(): boolean {
        return this.held !== null;
    }

    get isPlaying(): boolean {
        return this.snapshot.isPlaying;
    }

    get isRepeating(): boolean {
        return this.snapshot.isRepeating;
    }

    get seconds(): number {
        const { durationSeconds, isPlaying, positionSeconds } = this.snapshot;
        if (this.held !== null) return this.held;
        if (durationSeconds === null || !isPlaying || this.isBuffering)
            return positionSeconds;
        const since = (this.now() - this.reportedAt) / MS_PER_SECOND;
        return Math.min(durationSeconds, positionSeconds + since);
    }

    get share(): number {
        const { durationSeconds } = this.snapshot;
        if (durationSeconds === null) return 0;
        return clampUnit(this.seconds / durationSeconds);
    }

    connect(player: RecordPlayer): void {
        this.player = player;
        this.publish({ status: DeckStatus.Ready });
    }

    disconnect(status: DeckStatus): void {
        clearTimeout(this.unconfirmedPlay);
        this.player = null;
        this.expectation = null;
        this.held = null;
        this.started = false;
        this.publish({ ...INITIAL_DECK, status });
    }

    hold(seconds: number): void {
        const { durationSeconds, isPlaying } = this.snapshot;
        if (durationSeconds === null || this.player === null) return;
        if (isPlaying && this.held === null) this.player.pause();
        this.held = Math.min(durationSeconds - 1, Math.max(0, seconds));
        this.publish({ positionSeconds: this.held });
    }

    park(): void {
        const { isPlaying } = this.snapshot;
        this.held = null;
        this.isParked = true;
        if (isPlaying) this.player?.pause();
        if (this.started) this.command(false, 0);
    }

    playFrom(share: number): void {
        const { durationSeconds } = this.snapshot;
        this.held = null;
        if (this.player === null) return;
        if (durationSeconds === null || !this.started) {
            this.player.play();
            this.command(true, 0);
            return;
        }
        const seconds = Math.floor(clampUnit(share) * (durationSeconds - 1));
        this.player.seek(seconds);
        this.player.resume();
        this.command(true, seconds);
    }

    release(): void {
        if (this.held === null || this.player === null) return;
        const { isPlaying } = this.snapshot;
        const seconds = Math.floor(this.held);
        this.held = null;
        this.player.seek(seconds);
        if (isPlaying) this.player.resume();
        this.command(isPlaying, seconds);
    }

    report(report: PlaybackReport): void {
        const seconds = report.positionMs / MS_PER_SECOND;
        const durationSeconds = report.durationMs / MS_PER_SECOND;
        if (
            this.held !== null ||
            durationSeconds <= 0 ||
            this.isStale(report.isPaused, seconds)
        )
            return;
        clearTimeout(this.unconfirmedPlay);
        const wasNearEnd =
            this.snapshot.positionSeconds >= durationSeconds - SETTLE_SECONDS;
        const hasFinished =
            seconds >= durationSeconds - END_TOLERANCE_SECONDS ||
            (report.isPaused && seconds === 0 && wasNearEnd);
        if (hasFinished && this.snapshot.isRepeating && !this.isFinished) {
            this.restart();
            return;
        }
        this.isFinished = hasFinished;
        this.isBuffering = report.isBuffering;
        this.reportedAt = this.now();
        if (!report.isPaused) {
            this.started = true;
            this.isParked = false;
        }
        this.publish({
            durationSeconds,
            isPlaying: !report.isPaused && !hasFinished,
            positionSeconds: hasFinished ? durationSeconds : seconds,
        });
    }

    restart(): void {
        if (this.player === null) return;
        if (this.started) this.player.restart();
        else this.player.play();
        this.command(true, 0);
    }

    toggle(): void {
        if (this.player === null) return;
        const { isPlaying } = this.snapshot;
        if (isPlaying) {
            const { seconds } = this;
            this.player.pause();
            this.command(false, seconds);
            return;
        }
        if (!this.started || this.isFinished || this.isParked) {
            this.restart();
            return;
        }
        this.player.resume();
        this.command(true, this.snapshot.positionSeconds);
    }

    toggleRepeat(): void {
        this.publish({ isRepeating: !this.snapshot.isRepeating });
    }
}
