export interface SparklinePoint {
    readonly x: number;
    readonly y: number;
}

export class EmptySparklineError extends Error {
    constructor() {
        super('A sparkline needs at least one point');
        this.name = 'EmptySparklineError';
    }
}

export class Sparkline {
    private readonly first: SparklinePoint;
    readonly points: readonly SparklinePoint[];

    constructor(
        readonly source: string,
        readonly width: number,
        readonly height: number,
    ) {
        this.points = source.split(' ').map((pair) => {
            const [x = 0, y = 0] = pair.split(',').map(Number);
            return { x, y };
        });
        const [first] = this.points;
        if (first === undefined || source.trim() === '')
            throw new EmptySparklineError();
        this.first = first;
    }

    get areaPoints(): string {
        return `${this.source} ${String(this.width)},${String(this.height)} 0,${String(this.height)}`;
    }

    heightShareAt(share: number): number {
        const x = Math.min(1, Math.max(0, share)) * this.width;
        let before = this.first;
        for (const point of this.points) {
            if (point.x >= x) {
                const span = point.x - before.x;
                const progress = span === 0 ? 1 : (x - before.x) / span;
                return (
                    (before.y + (point.y - before.y) * progress) / this.height
                );
            }
            before = point;
        }
        return before.y / this.height;
    }
}
