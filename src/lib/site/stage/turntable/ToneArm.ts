import {
    BoxGeometry,
    CatmullRomCurve3,
    ConeGeometry,
    CylinderGeometry,
    Group,
    Mesh,
    TubeGeometry,
    Vector3,
} from 'three';

import { ARM_LENGTH } from '~/lib/site/record/recordGroove';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import { extrude, lathe, polygonShape } from '~/lib/site/stage/StageGeometry';

import { type TurntableMaterials } from './TurntableMaterials';

const HEAD_START = ARM_LENGTH - 0.38;
const HEAD_TILT = 0.12;
const ARM_CURVE = new CatmullRomCurve3([
    new Vector3(0, 0.5, 0),
    new Vector3(0, 0, 0),
    new Vector3(0.05, -0.7, 0.01),
    new Vector3(0.17, -1.55, 0),
    new Vector3(0.1, -2.1, -0.04),
    new Vector3(0, -HEAD_START, -0.1),
]);

export class ToneArm {
    private readonly lever = new MovingPart();
    readonly group = new MovingPart();
    readonly target: Mesh;

    constructor(materials: TurntableMaterials, stylusDrop: number) {
        const { brass, dark, hidden, steel } = materials;
        const tube = new Mesh(
            new TubeGeometry(ARM_CURVE, 140, 0.036, 20),
            steel,
        );
        const weight = new Mesh(
            lathe(
                [
                    [0.03, -0.17],
                    [0.17, -0.17],
                    [0.19, -0.14],
                    [0.19, 0.08],
                    [0.165, 0.1],
                    [0.165, 0.17],
                    [0.03, 0.17],
                ],
                64,
            ),
            brass,
        );
        weight.rotation.x = Math.PI / 2;
        weight.position.y = 0.46;
        const bearing = new Mesh(
            new CylinderGeometry(0.1, 0.1, 0.34, 48),
            brass,
        );
        bearing.rotation.z = Math.PI / 2;
        const collar = new Mesh(
            new CylinderGeometry(0.052, 0.052, 0.1, 32),
            brass,
        );
        collar.position.set(0.01, -HEAD_START + 0.03, -0.095);

        const head = new Group();
        const shell = new Mesh(
            extrude(
                polygonShape([
                    [-0.05, 0],
                    [0.05, 0],
                    [0.085, -0.14],
                    [0.085, -0.44],
                    [-0.085, -0.44],
                    [-0.085, -0.14],
                ]),
                { bevel: 0.012, depth: 0.04 },
            ),
            dark,
        );
        const cartridge = new Mesh(new BoxGeometry(0.12, 0.22, 0.09), brass);
        cartridge.position.set(0, -0.31, -0.065);
        const lift = new Mesh(
            new CylinderGeometry(0.012, 0.012, 0.2, 12),
            steel,
        );
        lift.rotation.z = Math.PI / 2 - 0.5;
        lift.position.set(0.16, -0.38, 0.03);
        head.position.set(0, -HEAD_START, -0.1);
        head.rotation.x = HEAD_TILT;
        head.add(shell, cartridge, lift);
        const stylus = new Mesh(new ConeGeometry(0.016, 0.09, 16), steel);
        stylus.rotation.x = -Math.PI / 2;
        stylus.position.set(0, -ARM_LENGTH, -stylusDrop + 0.045);

        this.target = new Mesh(new BoxGeometry(0.5, 1.5, 0.5), hidden);
        this.target.position.set(0.04, -ARM_LENGTH + 0.45, 0);
        this.lever.add(
            tube,
            weight,
            bearing,
            collar,
            head,
            stylus,
            this.target,
        );
        this.lever.traverse((part) => {
            part.castShadow = part !== this.target;
            part.receiveShadow = part !== this.target;
        });
        this.group.add(this.lever);
    }

    pose(yaw: number, lift: number): void {
        this.group.rotation.z = yaw;
        this.lever.rotation.x = -lift;
    }
}
