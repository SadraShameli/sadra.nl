import { clampUnit } from '~/lib/site/stage/MotionTrack';

const LANDING_SLACK_PX = 32;

export class SectionTrack {
    private readonly edges: readonly number[];

    constructor(starts: readonly number[], limit: number) {
        let reached = 0;
        this.edges = [...starts, limit].map((edge) => {
            reached = Math.max(reached, Math.min(limit, edge));
            return reached;
        });
    }

    private bounds(section: number): readonly [number, number] {
        const from = this.edges[section] ?? 0;
        return [from, this.edges[section + 1] ?? from];
    }

    get sections(): number {
        return this.edges.length - 1;
    }

    currentAt(scrolled: number): number {
        const next = this.edges.findIndex(
            (edge) => edge > scrolled + LANDING_SLACK_PX,
        );
        return next === -1 ? this.sections - 1 : Math.max(0, next - 1);
    }

    scrollAt(section: number, share: number): number {
        const [from, to] = this.bounds(section);
        return from + (to - from) * clampUnit(share);
    }

    shareOf(section: number, scrolled: number): number {
        const [from, to] = this.bounds(section);
        if (to === from) return scrolled >= to ? 1 : 0;
        return clampUnit((scrolled - from) / (to - from));
    }
}
