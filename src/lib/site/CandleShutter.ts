import { SeededRandom } from './DecorativeSeries';

export interface ShutterStrip {
    readonly delay: number;
    readonly split: number;
}

export class CandleShutter {
    readonly strips: readonly ShutterStrip[];

    constructor(seed: number, count: number) {
        const random = new SeededRandom(seed);
        let split = 0.55;
        this.strips = Array.from({ length: count }, (_, index) => {
            split = Math.min(
                0.78,
                Math.max(0.22, split + (random.next() - 0.5) * 0.34),
            );
            return {
                delay: (index / count) * 0.7 + random.next() * 0.3,
                split,
            };
        });
    }
}
