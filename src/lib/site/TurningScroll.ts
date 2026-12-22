export const TURN_SHARE = 0.14;
const RAMP_SHARE_OF_HEIGHT = 0.84;
const RAMP_SHARE_OF_WIDTH = 0.6;

interface Bend {
    readonly from: number;
    readonly to: number;
}

export class TurningScroll {
    private readonly ramp: number;
    private readonly turn: number;

    constructor(
        private readonly distance: number,
        viewWidth: number,
        viewHeight: number,
    ) {
        this.turn = viewHeight * TURN_SHARE;
        this.ramp = Math.max(
            2 * this.turn,
            Math.min(
                viewHeight * RAMP_SHARE_OF_HEIGHT,
                viewWidth * RAMP_SHARE_OF_WIDTH,
            ),
        );
    }

    private easedDistance(beyond: number): number {
        const reached = Math.min(beyond, this.ramp);
        return reached - reached ** 2 / (2 * this.ramp);
    }

    private roundedCorner(away: number): number {
        if (Math.abs(away) >= this.turn) return 0;
        return (away + this.turn) ** 2 / (4 * this.turn) - Math.max(0, away);
    }

    get bends(): readonly [Bend, Bend] {
        const end = this.distance - this.turn;
        return [
            { from: this.turn - this.ramp, to: this.turn },
            { from: end, to: end + this.ramp },
        ];
    }

    get pinnedBetween(): readonly [number, number] {
        return [0, this.distance];
    }

    scrolledAt(steadyShift: number): number {
        return steadyShift + this.turn;
    }

    settle(scrolled: number): number {
        return (
            this.roundedCorner(-scrolled) -
            this.roundedCorner(scrolled - this.distance)
        );
    }

    sideways(scrolled: number): number {
        const steady = this.distance - 2 * this.turn;
        const travelled = scrolled - this.turn;
        if (travelled < 0) return -this.easedDistance(-travelled);
        if (travelled > steady)
            return steady + this.easedDistance(travelled - steady);
        return travelled;
    }
}
