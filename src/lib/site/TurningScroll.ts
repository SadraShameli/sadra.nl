export const TURN_SHARE = 0.1;

interface Bend {
    readonly from: number;
    readonly to: number;
}

export class TurningScroll {
    private readonly turn: number;

    constructor(
        private readonly distance: number,
        viewHeight: number,
    ) {
        this.turn = viewHeight * TURN_SHARE;
    }

    private roundedCorner(away: number): number {
        if (Math.abs(away) >= this.turn) return 0;
        return (away + this.turn) ** 2 / (4 * this.turn) - Math.max(0, away);
    }

    get bends(): readonly [Bend, Bend] {
        const { distance, turn } = this;
        return [
            { from: -turn, to: turn },
            { from: distance - turn, to: distance + turn },
        ];
    }

    get pinnedBetween(): readonly [number, number] {
        return [0, this.distance];
    }

    settle(scrolled: number): number {
        return (
            this.roundedCorner(-scrolled) -
            this.roundedCorner(scrolled - this.distance)
        );
    }

    sideways(scrolled: number): number {
        const travelled = Math.min(this.distance, Math.max(0, scrolled));
        return (
            travelled +
            this.roundedCorner(scrolled) -
            this.roundedCorner(this.distance - scrolled)
        );
    }
}
