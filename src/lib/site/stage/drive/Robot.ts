import {
    type BufferGeometry,
    CatmullRomCurve3,
    CylinderGeometry,
    Group,
    PlaneGeometry,
    Shape,
    Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { MovingPart } from '~/lib/site/stage/MovingPart';
import { extrude, lathe } from '~/lib/site/stage/StageGeometry';

import { type DriveMaterials } from './DriveMaterials';
import { block, solid } from './solids';

const SPOKES = 12;
const FULL_TURN = Math.PI * 2;
const RIBBON_STEPS = 40;
const RIBBON_HALF_WIDTH = 0.13;
const AXLES = [
    { isFront: false, x: -0.78 },
    { isFront: true, x: 0.72 },
] as const;
const TRACK_HALF = 0.62;
const WHEEL_SEGMENTS = 80;

export const WHEEL_RADIUS = 0.37;

export interface RobotPose {
    readonly heading: number;
    readonly lean: number;
    readonly position: Vector3;
    readonly rolled: number;
    readonly steer: number;
}

export class Robot {
    private readonly body = new MovingPart();
    private readonly head = new MovingPart();
    private readonly steering: readonly Group[];
    private readonly wheels: readonly Group[];
    readonly group = new MovingPart();

    constructor(private readonly materials: DriveMaterials) {
        this.addChassis();
        this.addElectronics();
        this.addLidar();
        this.addBumper();
        this.addRibbon();
        const wheels: Group[] = [];
        const steering: Group[] = [];
        const tyre = createTyre();
        const rim = createRim();
        for (const { isFront, x } of AXLES)
            for (const side of [-1, 1]) {
                const pivot = new MovingPart();
                const wheel = new MovingPart();
                const face = this.createWheel(tyre, rim);
                if (side < 0) face.rotation.y = Math.PI;
                wheel.add(face);
                pivot.add(wheel);
                pivot.position.set(x, WHEEL_RADIUS, side * TRACK_HALF);
                this.group.add(pivot);
                wheels.push(wheel);
                if (isFront) steering.push(pivot);
            }
        this.wheels = wheels;
        this.steering = steering;
        this.group.add(this.body);
    }

    private addBumper(): void {
        const { foam, glow, steel } = this.materials;
        const outline = new Shape();
        outline.moveTo(0.98, -0.78);
        outline.lineTo(1.2, -0.8);
        outline.quadraticCurveTo(1.52, -0.42, 1.56, 0);
        outline.quadraticCurveTo(1.52, 0.42, 1.2, 0.8);
        outline.lineTo(0.98, 0.78);
        outline.quadraticCurveTo(1.16, 0.4, 1.02, 0.24);
        outline.lineTo(1.02, -0.24);
        outline.quadraticCurveTo(1.16, -0.4, 0.98, -0.78);
        const bumper = solid(
            extrude(outline, { bevel: 0.03, bevelSegments: 4, depth: 0.2 }),
            foam,
        );
        bumper.rotation.x = -Math.PI / 2;
        bumper.position.y = 0.32;
        this.body.add(bumper);
        for (const z of [-0.46, -0.17, 0.17, 0.46]) {
            const screw = solid(
                new CylinderGeometry(0.035, 0.035, 0.03, 20),
                steel,
            );
            screw.position.set(Math.abs(z) > 0.3 ? 1.24 : 1.2, 0.43, z);
            this.body.add(screw);
        }
        for (const z of [-0.4, 0.4])
            this.body.add(block([0.03, 0.05, 0.16], [1.5, 0.32, z], glow));
    }

    private addChassis(): void {
        const { brass, plastic, steel } = this.materials;
        const axle = (x: number) => {
            const rod = solid(
                new CylinderGeometry(0.035, 0.035, 1.2, 16),
                steel,
            );
            rod.rotation.x = Math.PI / 2;
            rod.position.set(x, WHEEL_RADIUS, 0);
            return rod;
        };
        this.group.add(...AXLES.map(({ x }) => axle(x)));
        this.body.add(
            block([2.05, 0.07, 0.62], [0.05, 0.27, 0], plastic),
            block([0.72, 0.3, 0.56], [-0.72, 0.5, 0], plastic, 0.12),
            block([0.62, 0.05, 0.5], [-0.66, 0.68, 0], plastic, 0.02),
            block([0.05, 0.34, 0.5], [-0.34, 0.48, 0], brass, 0.01),
            block([1.12, 0.04, 0.6], [0.22, 0.5, 0], plastic, 0.015),
        );
    }

    private addElectronics(): void {
        const { board, brass, copper, glass, plastic, steel } = this.materials;
        this.body.add(
            block([1, 0.035, 0.58], [0.2, 0.33, 0], board, 0.01),
            block([0.92, 0.03, 0.54], [0.24, 0.6, 0], board, 0.01),
            block([0.17, 0.14, 0.15], [0.62, 0.68, 0.17], steel, 0.01),
            block([0.17, 0.14, 0.15], [0.62, 0.68, -0.02], steel, 0.01),
            block([0.17, 0.12, 0.13], [0.62, 0.67, -0.2], steel, 0.01),
            block([0.14, 0.13, 0.05], [-0.16, 0.41, 0.28], brass, 0.01),
            block([0.1, 0.09, 0.05], [0.04, 0.39, 0.28], copper, 0.01),
            block([0.16, 0.05, 0.07], [0.22, 0.38, 0.27], glass, 0.01),
        );
        for (const [x, z] of [
            [0.42, 0.27],
            [0.52, 0.27],
            [0.1, -0.27],
        ] as const) {
            const capacitor = solid(
                new CylinderGeometry(0.04, 0.04, 0.12, 20),
                plastic,
            );
            capacitor.position.set(x, 0.41, z);
            this.body.add(capacitor);
        }
        const camera = new Group();
        camera.add(
            block([0.03, 0.2, 0.24], [0, 0, 0], board, 0.008),
            block([0.05, 0.09, 0.09], [0.03, 0.01, 0], plastic, 0.015),
        );
        camera.position.set(1.42, 0.55, 0);
        camera.rotation.z = -0.42;
        this.body.add(camera);
    }

    private addLidar(): void {
        const { glass, lidar, plastic } = this.materials;
        const base = solid(
            lathe([
                [0, 0],
                [0.36, 0],
                [0.36, 0.13],
                [0.33, 0.15],
                [0, 0.15],
            ]),
            plastic,
        );
        const cap = solid(
            lathe([
                [0.36, 0.165],
                [0.375, 0.17],
                [0.375, 0.2],
                [0.36, 0.215],
                [0.355, 0.39],
                [0.34, 0.41],
                [0, 0.41],
            ]),
            lidar,
        );
        const eye = block([0.05, 0.16, 0.09], [0.34, 0.02, 0.3], glass, 0.02);
        for (const mesh of [base, cap]) mesh.rotation.x = -Math.PI / 2;
        eye.position.set(0.335, 0.3, 0);
        this.head.add(cap, eye);
        const mount = new Group();
        mount.position.set(0.16, 0.74, 0);
        mount.add(base, this.head);
        for (const angle of [0.6, 2.5, 3.8, 5.7]) {
            const post = solid(
                new CylinderGeometry(0.035, 0.045, 0.24, 16),
                plastic,
            );
            post.position.set(
                Math.cos(angle) * 0.35,
                0,
                Math.sin(angle) * 0.35,
            );
            mount.add(post);
        }
        this.body.add(mount);
    }

    private addRibbon(): void {
        const path = new CatmullRomCurve3([
            new Vector3(0.44, 0.7, 0),
            new Vector3(0.66, 0.8, 0),
            new Vector3(0.88, 0.75, 0),
            new Vector3(1.04, 0.56, 0),
            new Vector3(1.2, 0.46, 0),
            new Vector3(1.4, 0.47, 0),
        ]);
        const strip = new PlaneGeometry(1, 1, RIBBON_STEPS, 1);
        const position = strip.getAttribute('position');
        for (let index = 0; index < position.count; index++) {
            const { x, y } = path.getPoint(
                (index % (RIBBON_STEPS + 1)) / RIBBON_STEPS,
            );
            position.setXYZ(
                index,
                x,
                y,
                index > RIBBON_STEPS ? RIBBON_HALF_WIDTH : -RIBBON_HALF_WIDTH,
            );
        }
        strip.computeVertexNormals();
        this.body.add(solid(strip, this.materials.ribbon));
    }

    private createWheel(tyre: BufferGeometry, rim: BufferGeometry): Group {
        const { brass, cream, rim: chrome, rubber, steel } = this.materials;
        const wheel = new Group();
        const nut = solid(new CylinderGeometry(0.035, 0.035, 0.05, 6), brass);
        nut.rotation.x = Math.PI / 2;
        nut.position.z = 0.13;
        const back = solid(
            lathe([
                [0.27, -0.1],
                [0, -0.1],
            ]),
            cream,
        );
        const hub = solid(new CylinderGeometry(0.06, 0.06, 0.2, 24), steel);
        hub.rotation.x = Math.PI / 2;
        wheel.add(solid(tyre, rubber), solid(rim, chrome), nut, back, hub);
        return wheel;
    }

    pose({ heading, lean, position, rolled, steer }: RobotPose): void {
        this.group.position.copy(position);
        this.group.rotation.y = heading;
        this.body.rotation.x = lean;
        for (const wheel of this.wheels)
            wheel.rotation.z = -rolled / WHEEL_RADIUS;
        for (const pivot of this.steering) pivot.rotation.y = steer;
    }

    scan(angle: number): void {
        this.head.rotation.y = -angle;
    }
}

function createRim(): BufferGeometry {
    const ring = lathe(
        [
            [0.245, -0.12],
            [0.27, -0.12],
            [0.285, 0.115],
            [0.272, 0.13],
            [0.255, 0.115],
            [0.245, 0.06],
        ],
        WHEEL_SEGMENTS,
    );
    const spoke = new Shape();
    spoke.moveTo(0.05, -0.022);
    spoke.quadraticCurveTo(0.15, -0.012, 0.26, -0.052);
    spoke.lineTo(0.26, -0.012);
    spoke.quadraticCurveTo(0.15, 0.022, 0.05, 0.012);
    spoke.closePath();
    const blade = extrude(spoke, {
        bevel: 0.005,
        bevelSegments: 1,
        curveSegments: 6,
        depth: 0.045,
    });
    blade.translate(0, 0, 0.085);
    const spokes = Array.from({ length: SPOKES }, (_, index) =>
        blade.clone().rotateZ((index / SPOKES) * FULL_TURN),
    );
    const cap = lathe(
        [
            [0.075, 0.04],
            [0.075, 0.11],
            [0.055, 0.125],
            [0, 0.125],
        ],
        WHEEL_SEGMENTS,
    );
    return mergeGeometries(
        [ring, cap, ...spokes].map((part) =>
            part.index === null ? part : part.toNonIndexed(),
        ),
    );
}

function createTyre(): BufferGeometry {
    const grooves = [-0.09, -0.03, 0.03, 0.09].flatMap(
        (z) =>
            [
                [WHEEL_RADIUS, z - 0.012],
                [WHEEL_RADIUS - 0.014, z - 0.008],
                [WHEEL_RADIUS - 0.014, z + 0.008],
                [WHEEL_RADIUS, z + 0.012],
            ] as const,
    );
    return lathe(
        [
            [0.27, -0.13],
            [0.31, -0.155],
            [0.35, -0.145],
            [WHEEL_RADIUS - 0.004, -0.12],
            ...grooves,
            [WHEEL_RADIUS - 0.004, 0.12],
            [0.35, 0.145],
            [0.31, 0.155],
            [0.28, 0.13],
        ],
        WHEEL_SEGMENTS,
    );
}
