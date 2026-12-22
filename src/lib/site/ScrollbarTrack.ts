const SMALLEST_THUMB = 40;

export class ScrollbarTrack {
    private readonly travel: number;
    readonly limit: number;
    readonly thumb: number;

    constructor(track: number, view: number, page: number) {
        this.thumb = Math.min(
            track,
            Math.max(SMALLEST_THUMB, (track * view) / page),
        );
        this.travel = track - this.thumb;
        this.limit = Math.max(0, page - view);
    }

    get isNeeded(): boolean {
        return this.limit > 0;
    }

    offsetAt(scrolled: number): number {
        return this.limit === 0 ? 0 : (scrolled / this.limit) * this.travel;
    }

    scrollAt(offset: number): number {
        if (this.travel === 0) return 0;
        const share = Math.min(1, Math.max(0, offset / this.travel));
        return share * this.limit;
    }
}
