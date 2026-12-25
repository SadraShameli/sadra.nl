const STORED_WEIGHT_SLACK_KG = 0.001;

export interface PlateLoad {
    perSide: number[];
    remainderKg: number;
    totalLoadedKg: number;
}

export class PlateCalculator {
    readonly bar: number;

    readonly plates: readonly number[];

    constructor(barKg: number, availableKg: readonly number[]) {
        this.bar = Math.max(0, barKg);
        this.plates = availableKg
            .filter((p) => Number.isFinite(p) && p > 0)
            .toSorted((a, b) => b - a);
    }

    load(targetKg: number): PlateLoad {
        if (!Number.isFinite(targetKg) || targetKg <= this.bar) {
            return {
                perSide: [],
                remainderKg:
                    this.bar - targetKg > STORED_WEIGHT_SLACK_KG
                        ? this.bar - targetKg
                        : 0,
                totalLoadedKg: this.bar,
            };
        }

        const totalPlatesKg = targetKg - this.bar;
        let perSideKg = totalPlatesKg / 2;
        const perSide: number[] = [];

        for (const plate of this.plates) {
            while (perSideKg + STORED_WEIGHT_SLACK_KG >= plate) {
                perSide.push(plate);
                perSideKg -= plate;
            }
        }

        const isLoaded = Math.abs(perSideKg) <= STORED_WEIGHT_SLACK_KG;
        const remainderKg = isLoaded ? 0 : perSideKg * 2;
        const totalLoadedKg = targetKg - remainderKg;

        return { perSide, remainderKg, totalLoadedKg };
    }
}
