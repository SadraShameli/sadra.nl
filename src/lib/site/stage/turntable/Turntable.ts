import {
    CylinderGeometry,
    InstancedMesh,
    Matrix4,
    Mesh,
    type Object3D,
    type Raycaster,
    Shape,
    Vector3,
} from 'three';

import {
    ARM_LENGTH,
    ARM_PIVOT,
    ARM_REST_YAW,
    SPINDLE,
} from '~/lib/site/record/recordGroove';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import { extrude, lathe } from '~/lib/site/stage/StageGeometry';
import { type StagePalette } from '~/lib/site/stage/StagePalette';

import { ToneArm } from './ToneArm';
import { TurntableMaterials } from './TurntableMaterials';
import { RECORD_THICKNESS, VinylRecord } from './VinylRecord';

const HALF_WIDTH = 2.6;
const HALF_DEPTH = 1.95;
const PLINTH_HEIGHT = 0.56;
const CORNER_RADIUS = 0.16;
const FOOT_HEIGHT = 0.2;
const PLATTER_TOP = 0.17;
const ARM_HEIGHT = 0.52;
const STROBE_DOTS = 120;
const PLATTER_RADIUS = 1.76;
const RECORD_TOP = PLATTER_TOP + RECORD_THICKNESS;
const RECORD_DROP_HEIGHT = 1.5;
const RECORD_DROP_TILT = 0.62;
const BUTTON_TRAVEL = 0.035;

export const TURNTABLE_DROP = PLINTH_HEIGHT + FOOT_HEIGHT;

export enum DeckPart {
    Arm = 'arm',
    PlayButton = 'play-button',
    Record = 'record',
    RepeatKnob = 'repeat-knob',
}

export interface TurntablePose {
    readonly armLift: number;
    readonly armYaw: number;
    readonly playLamp: number;
    readonly recordAway: number;
    readonly repeatLamp: number;
    readonly spin: number;
}

export class Turntable {
    private readonly arm: ToneArm;
    private readonly disc = new MovingPart();
    private readonly materials = new TurntableMaterials();
    private readonly parts: ReadonlyMap<Object3D, DeckPart>;
    private readonly platter = new MovingPart();
    private readonly playButton: MovingPart;
    private readonly record: VinylRecord;
    private readonly repeatKnob: MovingPart;
    readonly group = new MovingPart();

    constructor() {
        this.group.rotation.x = -Math.PI / 2;
        this.record = new VinylRecord(this.materials);
        this.arm = new ToneArm(this.materials, ARM_HEIGHT - RECORD_TOP);
        this.addPlinth();
        this.addPlatter();
        this.disc.position.set(SPINDLE.x, SPINDLE.y, PLATTER_TOP);
        this.disc.add(this.record.group);
        this.addArmBase();
        this.playButton = this.addControl(
            -2.24,
            -1.56,
            this.materials.playLamp,
        );
        this.repeatKnob = this.addControl(
            2.24,
            -1.56,
            this.materials.repeatLamp,
        );
        this.group.add(this.disc, this.arm.group);
        this.parts = new Map<Object3D, DeckPart>([
            [this.arm.target, DeckPart.Arm],
            [this.playButton, DeckPart.PlayButton],
            [this.record.group, DeckPart.Record],
            [this.repeatKnob, DeckPart.RepeatKnob],
        ]);
    }

    private addArmBase(): void {
        const { brass, steel } = this.materials;
        const base = new Mesh(
            lathe(
                [
                    [0.36, 0],
                    [0.34, 0.09],
                    [0.3, 0.12],
                    [0, 0.12],
                ],
                96,
            ),
            brass,
        );
        const post = new Mesh(
            lathe(
                [
                    [0.13, 0.1],
                    [0.13, ARM_HEIGHT - 0.1],
                    [0.11, ARM_HEIGHT - 0.06],
                    [0, ARM_HEIGHT - 0.06],
                ],
                64,
            ),
            steel,
        );
        for (const mesh of [base, post])
            mesh.position.set(ARM_PIVOT.x, ARM_PIVOT.y, 0);
        const rest = new Mesh(
            new CylinderGeometry(0.045, 0.06, ARM_HEIGHT - 0.05, 32),
            brass,
        );
        rest.rotation.x = Math.PI / 2;
        const reach = ARM_LENGTH * 0.52;
        rest.position.set(
            ARM_PIVOT.x + Math.sin(ARM_REST_YAW) * reach + 0.16,
            ARM_PIVOT.y - Math.cos(ARM_REST_YAW) * reach,
            (ARM_HEIGHT - 0.05) / 2,
        );
        this.arm.group.position.set(ARM_PIVOT.x, ARM_PIVOT.y, ARM_HEIGHT);
        this.addSolid(base, post, rest);
    }

    private addControl(
        x: number,
        y: number,
        lamp: Mesh['material'],
    ): MovingPart {
        const ring = new Mesh(
            lathe(
                [
                    [0.24, 0],
                    [0.225, 0.02],
                    [0.2, 0.012],
                ],
                64,
            ),
            lamp,
        );
        ring.position.set(x, y, 0);
        const button = new Mesh(
            lathe(
                [
                    [0.18, 0],
                    [0.175, 0.065],
                    [0.15, 0.085],
                    [0, 0.085],
                ],
                64,
            ),
            this.materials.brass,
        );
        button.castShadow = true;
        button.receiveShadow = true;
        const part = new MovingPart(button);
        part.position.set(x, y, 0);
        this.group.add(ring, part);
        return part;
    }

    private addPlatter(): void {
        const { brass, dark, mat, steel } = this.materials;
        const rim = new Mesh(
            lathe([
                [PLATTER_RADIUS - 0.05, 0.015],
                [PLATTER_RADIUS, 0.03],
                [PLATTER_RADIUS, PLATTER_TOP - 0.05],
                [PLATTER_RADIUS - 0.03, PLATTER_TOP - 0.02],
                [1.6, PLATTER_TOP - 0.02],
            ]),
            brass,
        );
        const slip = new Mesh(
            lathe([
                [1.67, PLATTER_TOP - 0.02],
                [1.66, PLATTER_TOP - 0.004],
                [0, PLATTER_TOP - 0.004],
            ]),
            mat,
        );
        const spindle = new Mesh(
            lathe(
                [
                    [0.034, 0],
                    [0.034, RECORD_TOP + 0.055],
                    [0.02, RECORD_TOP + 0.085],
                    [0, RECORD_TOP + 0.09],
                ],
                32,
            ),
            steel,
        );
        const dots = new InstancedMesh(
            new CylinderGeometry(0.018, 0.018, 0.012, 12),
            dark,
            STROBE_DOTS,
        );
        const place = new Matrix4();
        const turn = new Matrix4();
        for (let index = 0; index < STROBE_DOTS; index++) {
            const angle = (index / STROBE_DOTS) * Math.PI * 2;
            turn.makeRotationZ(angle);
            place.makeTranslation(0, PLATTER_RADIUS, 0.075).premultiply(turn);
            dots.setMatrixAt(index, place);
        }
        for (const mesh of [rim, slip]) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
        }
        spindle.castShadow = true;
        this.platter.position.set(SPINDLE.x, SPINDLE.y, 0);
        this.platter.add(rim, slip, spindle, dots);
        this.group.add(this.platter);
    }

    private addPlinth(): void {
        const { brass, wood } = this.materials;
        const body = new Mesh(
            extrude(roundedPlate(HALF_WIDTH, HALF_DEPTH), {
                bevel: 0.05,
                bevelSegments: 5,
                depth: PLINTH_HEIGHT,
            }),
            wood,
        );
        body.position.z = -PLINTH_HEIGHT / 2;
        const inlay = new Mesh(
            extrude(roundedPlate(HALF_WIDTH + 0.006, HALF_DEPTH + 0.006), {
                bevel: 0,
                depth: 0.024,
            }),
            brass,
        );
        inlay.position.z = -PLINTH_HEIGHT * 0.74;
        this.addSolid(body, inlay);
        for (const x of [-1, 1])
            for (const y of [-1, 1]) {
                const foot = new Mesh(
                    new CylinderGeometry(0.26, 0.3, FOOT_HEIGHT, 48),
                    brass,
                );
                foot.rotation.x = Math.PI / 2;
                foot.position.set(
                    x * (HALF_WIDTH - 0.5),
                    y * (HALF_DEPTH - 0.45),
                    -PLINTH_HEIGHT - FOOT_HEIGHT / 2,
                );
                this.addSolid(foot);
            }
    }

    private addSolid(...meshes: readonly Mesh[]): void {
        for (const mesh of meshes) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
        }
        this.group.add(...meshes);
    }

    applyPalette(palette: StagePalette): void {
        this.materials.apply(palette);
    }

    dispose(): void {
        this.record.dispose();
        this.materials.dispose();
    }

    partAt(raycaster: Raycaster): DeckPart | null {
        for (const { object } of raycaster.intersectObject(this.group)) {
            let current: null | Object3D = object;
            while (current !== null) {
                const part = this.parts.get(current);
                if (part !== undefined) return part;
                current = current.parent;
            }
        }
        return null;
    }

    pointOnRecord(raycaster: Raycaster): null | Vector3 {
        const { direction, origin } = raycaster.ray
            .clone()
            .applyMatrix4(this.group.matrixWorld.clone().invert());
        if (direction.z >= 0) return null;
        const reach = (RECORD_TOP - origin.z) / direction.z;
        return origin
            .addScaledVector(direction, reach)
            .sub(new Vector3(SPINDLE.x, SPINDLE.y, 0));
    }

    pose(pose: TurntablePose): void {
        this.platter.rotation.z = pose.spin;
        this.disc.position.z =
            PLATTER_TOP + pose.recordAway * RECORD_DROP_HEIGHT;
        this.disc.rotation.x = pose.recordAway * RECORD_DROP_TILT;
        this.record.group.rotation.z = pose.spin;
        this.arm.pose(pose.armYaw, pose.armLift);
        this.playButton.position.z = -pose.playLamp * BUTTON_TRAVEL;
        this.repeatKnob.position.z = -pose.repeatLamp * BUTTON_TRAVEL;
        this.materials.light(this.materials.playLamp, pose.playLamp);
        this.materials.light(this.materials.repeatLamp, pose.repeatLamp);
    }
}

function roundedPlate(x: number, y: number): Shape {
    const radius = CORNER_RADIUS;
    const shape = new Shape();
    shape.absarc(x - radius, y - radius, radius, 0, Math.PI / 2);
    shape.absarc(radius - x, y - radius, radius, Math.PI / 2, Math.PI);
    shape.absarc(radius - x, radius - y, radius, Math.PI, Math.PI * 1.5);
    shape.absarc(x - radius, radius - y, radius, Math.PI * 1.5, Math.PI * 2);
    shape.closePath();
    return shape;
}
