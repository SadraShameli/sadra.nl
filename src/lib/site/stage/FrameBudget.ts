const SAMPLE_FRAMES = 40;
const SLOW_FRAME_SECONDS = 1 / 45;
const RESOLUTION_STEP = 0.8;
const PAUSE_SECONDS = 0.25;

export class FrameBudget {
    private frames = 0;
    private seconds = 0;
    private share = 1;

    constructor(private readonly minimumShare: number) {}

    get resolutionShare(): number {
        return this.share;
    }

    record(deltaSeconds: number): boolean {
        if (deltaSeconds > PAUSE_SECONDS) return false;
        this.frames += 1;
        this.seconds += deltaSeconds;
        if (this.frames < SAMPLE_FRAMES) return false;
        const average = this.seconds / this.frames;
        this.frames = 0;
        this.seconds = 0;
        if (average <= SLOW_FRAME_SECONDS || this.share <= this.minimumShare)
            return false;
        this.share = Math.max(this.minimumShare, this.share * RESOLUTION_STEP);
        return true;
    }
}
