import { GpuQueue } from './GpuQueue';
import { type DrawFrame, type StagePulse } from './StagePulse';

const HALF_BEAT_MS = 1000 / 120;
const FULL_BEAT_MS = 1000 / 60;
const LATE_BEAT_MS = 3;
const SHORTEST_DOUBLED_BEAT_MS = 12;
const LONGEST_DOUBLED_BEAT_MS = 25;
const PAUSE_MS = 250;
const BEAT_SMOOTHING = 0.1;
const JUDGED_BEATS = 60;
const WORTHWHILE_DRAWS_PER_BEAT = 1.4;
const POOR_ROUNDS_ALLOWED = 2;
const SMALLEST_STEP_MS = 0.5;

export class DoublePulse implements StagePulse {
    private beatGap = FULL_BEAT_MS;
    private beats = 0;
    private draw: DrawFrame | null = null;
    private draws = 0;
    private lastBeat: null | number = null;
    private lastDrawn = -Infinity;
    private poorRounds = 0;
    private queue: GpuQueue | null = null;
    private timer: ReturnType<typeof setTimeout> | undefined;

    private advance(time: number, isBeat: boolean): void {
        clearTimeout(this.timer);
        this.show(time);
        if (this.draw === null) return;
        const step = this.isDoubling() ? HALF_BEAT_MS : this.beatGap;
        const isOnTime = isBeat && this.isDoubling();
        this.timer = setTimeout(
            () => this.advance(time + step, false),
            isOnTime ? step : step + LATE_BEAT_MS,
        );
    }

    private isDoubling(): boolean {
        return (
            this.poorRounds < POOR_ROUNDS_ALLOWED &&
            this.beatGap > SHORTEST_DOUBLED_BEAT_MS &&
            this.beatGap < LONGEST_DOUBLED_BEAT_MS
        );
    }

    private judge(): void {
        this.beats += 1;
        if (this.beats < JUDGED_BEATS) return;
        if (this.isDoubling()) {
            const isWorthwhile =
                this.draws >= this.beats * WORTHWHILE_DRAWS_PER_BEAT;
            this.poorRounds = isWorthwhile ? 0 : this.poorRounds + 1;
        }
        this.beats = 0;
        this.draws = 0;
    }

    private measure(time: number): void {
        const gap = this.lastBeat === null ? PAUSE_MS : time - this.lastBeat;
        this.lastBeat = time;
        if (gap <= 0 || gap >= PAUSE_MS) return;
        this.beatGap += (gap - this.beatGap) * BEAT_SMOOTHING;
    }

    private show(time: number): void {
        if (this.draw === null || this.queue?.hasRoom() !== true) return;
        this.lastDrawn = Math.max(time, this.lastDrawn + SMALLEST_STEP_MS);
        this.draws += 1;
        this.draw(this.lastDrawn);
        this.queue.enter();
    }

    beat(time: number): void {
        if (this.draw === null) return;
        this.measure(time);
        this.judge();
        this.advance(time, true);
    }

    start(context: WebGL2RenderingContext, draw: DrawFrame): void {
        this.queue ??= new GpuQueue(context);
        this.draw = draw;
        this.beats = 0;
        this.draws = 0;
        this.lastBeat = null;
        this.poorRounds = 0;
        this.timer = setTimeout(
            () => this.advance(performance.now(), false),
            FULL_BEAT_MS,
        );
    }

    stop(): void {
        this.draw = null;
        clearTimeout(this.timer);
    }
}
