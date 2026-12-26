import { CylinderGeometry, Group, type Mesh, SphereGeometry } from 'three';

import {
    clampUnit,
    easeInOut,
    easeOutExpo,
    mix,
} from '~/lib/site/stage/MotionTrack';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import { type PlainFinish } from '~/lib/site/stage/PlainFinish';

import { type DriveMaterials } from './DriveMaterials';
import { block, copies, solid } from './solids';

const DAYS = 5;
const DAY_WIDTH = 0.7;
const ROW_HEIGHT = 0.52;
const LEFT = -1.28;
const TOP = 2.62;
const FACE = 0.08;
const STAGGER = 0.045;
const BOOKED_AT = 0.72;
const BARS = 9;
const BAR_STEP = 0.062;

interface Shift {
    readonly days: number;
    readonly from: number;
    readonly row: number;
    readonly tone: 'cream' | 'signal' | 'steel';
}

const SHIFTS: readonly Shift[] = [
    { days: 2, from: 0, row: 0, tone: 'cream' },
    { days: 1, from: 3, row: 0, tone: 'signal' },
    { days: 1, from: 0, row: 1, tone: 'signal' },
    { days: 3, from: 2, row: 1, tone: 'steel' },
    { days: 1, from: 0, row: 2, tone: 'steel' },
    { days: 1, from: 4, row: 2, tone: 'cream' },
    { days: 1, from: 1, row: 3, tone: 'cream' },
    { days: 2, from: 3, row: 3, tone: 'signal' },
];
const OPEN_SHIFT = { days: 2, from: 2, row: 2 } as const;
const ROWS = 4;

export class ShiftBoard {
    private readonly booked = new MovingPart();
    private readonly shifts: readonly Group[];
    private readonly voice: readonly Group[];
    readonly group = new MovingPart();

    constructor(private readonly materials: DriveMaterials) {
        this.addBoard();
        this.addPeople();
        this.shifts = SHIFTS.map((shift) => {
            const part = new MovingPart();
            part.add(shiftBlock(shift, materials[shift.tone]));
            return part;
        });
        this.addOpenShift();
        this.voice = this.addPhone();
        this.group.add(...this.shifts, this.booked);
    }

    private addBoard(): void {
        const { board, plastic, steel } = this.materials;
        const width = 4.62;
        const height = ROWS * ROW_HEIGHT + 0.62;
        this.group.add(
            block([width, height, 0.12], [0, 1.62, 0], plastic, 0.05),
            copies(
                new CylinderGeometry(0.05, 0.05, 0.03, 24).rotateX(Math.PI / 2),
                steel,
                Array.from(
                    { length: DAYS },
                    (_, day) =>
                        [
                            LEFT + (day + 0.5) * DAY_WIDTH,
                            TOP + 0.09,
                            0.07,
                        ] as const,
                ),
            ),
        );
        for (let row = 0; row < ROWS; row++)
            this.group.add(
                block(
                    [DAYS * DAY_WIDTH, ROW_HEIGHT - 0.06, 0.03],
                    [LEFT + (DAYS * DAY_WIDTH) / 2, rowHeight(row), 0.065],
                    board,
                    0.014,
                ),
            );
        for (const x of [-1.7, 1.7])
            this.group.add(
                block([0.1, 0.5, 0.1], [x, 0.25, -0.02], steel, 0.02),
                block([0.16, 0.06, 0.9], [x, 0.03, 0], steel, 0.02),
            );
    }

    private addOpenShift(): void {
        const { glow, plastic, white } = this.materials;
        const x = shiftCentre(OPEN_SHIFT);
        const y = rowHeight(OPEN_SHIFT.row);
        const width = shiftWidth(OPEN_SHIFT);
        const tick = new Group();
        const short = block(
            [0.05, 0.13, 0.03],
            [-0.07, -0.02, 0],
            plastic,
            0.01,
        );
        const long = block(
            [0.05, 0.24, 0.03],
            [0.045, 0.025, 0],
            plastic,
            0.01,
        );
        short.rotation.z = 0.78;
        long.rotation.z = -0.68;
        tick.position.set(width / 2 - 0.24, 0, 0.07);
        tick.add(short, long);
        this.booked.add(
            shiftBlock({ ...OPEN_SHIFT, from: 0, row: 0 }, white, true),
            tick,
        );
        this.booked.position.set(x, y, FACE);
        for (const side of [-1, 1])
            this.group.add(
                block(
                    [width, 0.018, 0.02],
                    [x, y + side * 0.18, 0.085],
                    glow,
                    0.005,
                ),
                block(
                    [0.018, 0.36, 0.02],
                    [x + (side * width) / 2, y, 0.085],
                    glow,
                    0.005,
                ),
            );
    }

    private addPeople(): void {
        const { rim, white } = this.materials;
        const rows = Array.from({ length: ROWS }, (_, row) => rowHeight(row));
        this.group.add(
            copies(
                new CylinderGeometry(0.19, 0.19, 0.05, 40).rotateX(Math.PI / 2),
                rim,
                rows.map((y) => [LEFT - 0.42, y, 0.07] as const),
            ),
            copies(
                new SphereGeometry(0.065, 20, 14),
                white,
                rows.map((y) => [LEFT - 0.42, y + 0.05, 0.12] as const),
            ),
            copies(
                new SphereGeometry(
                    0.11,
                    24,
                    14,
                    0,
                    Math.PI * 2,
                    0,
                    Math.PI / 2,
                ),
                white,
                rows.map((y) => [LEFT - 0.42, y - 0.13, 0.1] as const),
            ),
        );
    }

    private addPhone(): readonly Group[] {
        const { glass, glow, steel } = this.materials;
        const phone = new MovingPart();
        phone.add(
            block([0.86, 1.66, 0.1], [0, 0.83, 0], steel, 0.05),
            block([0.78, 1.56, 0.02], [0, 0.83, 0.05], glass, 0.01),
            block([0.22, 0.035, 0.01], [0, 1.52, 0.062], steel, 0.004),
            solid(
                new CylinderGeometry(0.1, 0.1, 0.02, 32)
                    .rotateX(Math.PI / 2)
                    .translate(0, 0.3, 0.062),
                glow,
            ),
        );
        const voice = Array.from({ length: BARS }, (_, index) => {
            const bar = new MovingPart();
            bar.position.set((index - (BARS - 1) / 2) * BAR_STEP, 0.95, 0.066);
            bar.add(block([0.03, 0.5, 0.012], [0, 0, 0], glow, 0.005));
            return bar;
        });
        phone.add(...voice);
        phone.position.set(-2.35, 0.02, 1.15);
        phone.rotation.set(-0.2, 0.3, 0, 'YXZ');
        this.group.add(phone);
        return voice;
    }

    plan(share: number, elapsedSeconds: number): void {
        for (const [index, shift] of this.shifts.entries()) {
            const own = easeOutExpo(clampUnit((share - index * STAGGER) * 2.2));
            shift.visible = own > 0;
            shift.position.set(mix(1.1, 0, own), 0, mix(0.7, 0, own));
            shift.scale.setScalar(Math.max(0.001, own));
        }
        const booked = easeInOut(
            clampUnit((share - BOOKED_AT) / (1 - BOOKED_AT)),
        );
        this.booked.visible = booked > 0;
        this.booked.position.z = mix(1.6, FACE, booked);
        this.booked.rotation.x = mix(-0.7, 0, booked);
        for (const [index, bar] of this.voice.entries()) {
            const beat =
                Math.sin(elapsedSeconds * 5.1 + index * 1.3) *
                Math.sin(elapsedSeconds * 2.3 + index * 0.7);
            const envelope = Math.cos(((index - 4) / BARS) * Math.PI);
            bar.scale.y = 0.12 + Math.abs(beat) * envelope * 0.88;
        }
    }
}

function rowHeight(row: number): number {
    return TOP - 0.24 - row * ROW_HEIGHT;
}

function shiftBlock(
    shift: Pick<Shift, 'days' | 'from' | 'row'>,
    material: PlainFinish,
    isCentred = false,
): Mesh {
    return block(
        [shiftWidth(shift), 0.36, 0.1],
        isCentred
            ? [0, 0, 0.02]
            : [shiftCentre(shift), rowHeight(shift.row), 0.12],
        material,
        0.045,
    );
}

function shiftCentre({ days, from }: Pick<Shift, 'days' | 'from'>): number {
    return LEFT + (from + days / 2) * DAY_WIDTH;
}

function shiftWidth({ days }: Pick<Shift, 'days'>): number {
    return days * DAY_WIDTH - 0.08;
}
