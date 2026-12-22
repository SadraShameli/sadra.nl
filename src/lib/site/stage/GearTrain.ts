const FULL_TURN = Math.PI * 2;
const ADDENDUM = 1;
const DEDENDUM = 1.2;
const READABLE_TOOTH_SHARE = 0.4;

export const MOVEMENT_GEAR_MODULE = 0.0126;

export interface GearArbor {
    readonly pinionTeeth: number;
    readonly wheelTeeth: number;
    readonly x: number;
    readonly y: number;
}

export interface GearLink {
    readonly bearing: number;
    readonly pinionTeeth: number;
    readonly wheelTeeth: number;
}

export type OutlinePoint = readonly [x: number, y: number];

export class GearTrain {
    private readonly links: readonly GearLink[];
    readonly arbors: readonly GearArbor[];

    constructor(
        readonly module: number,
        origin: OutlinePoint,
        driver: number,
        links: readonly GearLink[],
    ) {
        this.links = links;
        const arbors: GearArbor[] = [
            {
                pinionTeeth: 0,
                wheelTeeth: driver,
                x: origin[0],
                y: origin[1],
            },
        ];
        let previous = arbors[0];
        for (const link of links) {
            if (previous === undefined) break;
            const distance =
                pitchRadius(module, previous.wheelTeeth) +
                pitchRadius(module, link.pinionTeeth);
            previous = {
                pinionTeeth: link.pinionTeeth,
                wheelTeeth: link.wheelTeeth,
                x: previous.x + Math.cos(link.bearing) * distance,
                y: previous.y + Math.sin(link.bearing) * distance,
            };
            arbors.push(previous);
        }
        this.arbors = arbors;
    }

    angles(driverAngle: number): number[] {
        const angles = [driverAngle];
        let angle = driverAngle;
        let wheelTeeth = this.arbors[0]?.wheelTeeth ?? 0;
        for (const link of this.links) {
            const wheelPhase =
                ((link.bearing - angle) * wheelTeeth) / FULL_TURN;
            angle =
                link.bearing +
                Math.PI -
                (FULL_TURN / link.pinionTeeth) * (0.5 - wheelPhase);
            angles.push(angle);
            wheelTeeth = link.wheelTeeth;
        }
        return angles;
    }

    longestReadableStep(): number {
        let ratio = 1;
        let teeth = this.arbors[0]?.wheelTeeth ?? 0;
        let fastest = teeth;
        for (const link of this.links) {
            ratio *= teeth / link.pinionTeeth;
            teeth = link.wheelTeeth;
            fastest = Math.max(fastest, ratio * teeth);
        }
        return (READABLE_TOOTH_SHARE * FULL_TURN) / fastest;
    }
}

export function createMovementTrain(): GearTrain {
    return new GearTrain(MOVEMENT_GEAR_MODULE, [-0.4, 0.36], 62, [
        { bearing: -0.42, pinionTeeth: 14, wheelTeeth: 52 },
        { bearing: -2.2, pinionTeeth: 12, wheelTeeth: 46 },
        { bearing: -0.86, pinionTeeth: 10, wheelTeeth: 40 },
        { bearing: 0.42, pinionTeeth: 10, wheelTeeth: 24 },
    ]);
}

export function gearOutline(module: number, teeth: number): OutlinePoint[] {
    const pitch = pitchRadius(module, teeth);
    const root = pitch - module * DEDENDUM;
    const tip = pitch + module * ADDENDUM;
    const step = FULL_TURN / teeth;
    const profile = [
        [-0.34, root],
        [-0.25, pitch],
        [-0.12, tip],
        [0.12, tip],
        [0.25, pitch],
        [0.34, root],
    ] as const;
    return Array.from({ length: teeth }, (_, tooth) =>
        profile.map(([offset, radius]): OutlinePoint => {
            const angle = (tooth + offset) * step;
            return [Math.cos(angle) * radius, Math.sin(angle) * radius];
        }),
    ).flat();
}

export function pitchRadius(module: number, teeth: number): number {
    return (module * teeth) / 2;
}
