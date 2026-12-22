const SAMPLE_FRAMES = 40;
const SLOW_FRAME_SECONDS = 1 / 45;
const RESOLUTION_STEP = 0.8;
const PAUSE_SECONDS = 0.25;
const WORTHWHILE_SHARE = 0.9;

export class FrameBudget {
    private frames = 0;
    private isSettled = false;
    private seconds = 0;
    private share = 1;
    private slowest = 0;

    constructor(private readonly minimumShare: number) {}

    get resolutionShare(): number {
        return this.share;
    }

    record(deltaSeconds: number): boolean {
        if (this.isSettled || deltaSeconds > PAUSE_SECONDS) return false;
        this.frames += 1;
        this.seconds += deltaSeconds;
        if (this.frames < SAMPLE_FRAMES) return false;
        const average = this.seconds / this.frames;
        this.frames = 0;
        this.seconds = 0;
        if (average <= SLOW_FRAME_SECONDS) return false;
        if (this.share > this.minimumShare) {
            this.slowest = Math.max(this.slowest, average);
            this.share = Math.max(
                this.minimumShare,
                this.share * RESOLUTION_STEP,
            );
            return true;
        }
        this.isSettled = true;
        if (average < this.slowest * WORTHWHILE_SHARE) return false;
        this.share = 1;
        return true;
    }
}
