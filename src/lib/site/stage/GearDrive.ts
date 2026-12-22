import { type GearTrain } from './GearTrain';

const IDLE_RADIANS_PER_SECOND = 0.008;
const RADIANS_PER_TRAVEL = 0.085;

export class GearDrive {
    private driverAngle = 0;
    private readonly longestStep: number;

    constructor(private readonly train: GearTrain) {
        this.longestStep = train.longestReadableStep();
    }

    advance(seconds: number, travel: number): readonly number[] {
        const step =
            seconds * IDLE_RADIANS_PER_SECOND +
            Math.abs(travel) * RADIANS_PER_TRAVEL;
        this.driverAngle += Math.min(this.longestStep, step);
        return this.angles();
    }

    angles(): readonly number[] {
        return this.train.angles(this.driverAngle);
    }
}
