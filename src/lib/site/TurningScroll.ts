export const TURN_SHARE = 0.14;
const LEAD_SHARE = 0.7;

export class TurningScroll {
    private readonly ramp: number;
    private readonly turn: number;

    constructor(
        private readonly distance: number,
        viewHeight: number,
    ) {
        this.turn = viewHeight * TURN_SHARE;
        this.ramp = viewHeight * LEAD_SHARE + this.turn;
    }

    private easedDistance(beyond: number): number {
        const reached = Math.min(beyond, this.ramp);
        return reached - reached ** 2 / (2 * this.ramp);
    }

    private roundedCorner(away: number): number {
        if (Math.abs(away) >= this.turn) return 0;
        return (away + this.turn) ** 2 / (4 * this.turn) - Math.max(0, away);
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
