import {
    type BufferGeometry,
    CanvasTexture,
    CatmullRomCurve3,
    CylinderGeometry,
    Group,
    Mesh,
    MeshBasicMaterial,
    PlaneGeometry,
    Shape,
    SRGBColorSpace,
    TorusGeometry,
    TubeGeometry,
    Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { ExplodedLayer } from '~/lib/site/stage/ExplodedLayer';
import { GearDrive } from '~/lib/site/stage/GearDrive';
import {
    createMovementTrain,
    type GearArbor,
    gearOutline,
    MOVEMENT_GEAR_MODULE,
    type OutlinePoint,
    pitchRadius,
} from '~/lib/site/stage/GearTrain';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import { context2d, squareCanvas } from '~/lib/site/stage/StageCanvas';
import {
    circlePath,
    extrude,
    lathe,
    polygonShape,
    ringSectorPath,
} from '~/lib/site/stage/StageGeometry';
import { type StagePalette } from '~/lib/site/stage/StagePalette';

import { type DialFonts } from './WatchDial';
import { type WatchMaterials } from './WatchMaterials';

const SPOKES = 5;
const BALANCE_CENTER: OutlinePoint = [0.47, -0.45];
const BALANCE_RADIUS = 0.285;
const BALANCE_SPEED = 2.4;
const ROTOR_SPEED = 0.45;
const ROTOR_TRAVEL = 4;
const ROTOR_PRINT_SIZE = 1024;

interface MovingArbor {
    readonly baseline: number;
    readonly group: Group;
}

export class WatchMovement {
    private readonly arbors: readonly MovingArbor[];
    private readonly balance = new MovingPart();
    private readonly canvas = squareCanvas(ROTOR_PRINT_SIZE);
    private readonly hairspring = new MovingPart();
    private readonly print = new CanvasTexture(this.canvas);
    private readonly rotor = new MovingPart();
    private readonly train = createMovementTrain();
    private readonly drive = new GearDrive(this.train);
    readonly balanceLayer = new ExplodedLayer(-0.13, -1.45);
    readonly bridgeLayer = new ExplodedLayer(-0.165, -1.05);
    readonly plateLayer = new ExplodedLayer(-0.02, -0.4);
    readonly rotorLayer = new ExplodedLayer(-0.225, -2.05);
    readonly trainLayer = new ExplodedLayer(-0.09, -0.72);

    constructor(
        materials: WatchMaterials,
        private readonly fonts: DialFonts,
    ) {
        this.print.colorSpace = SRGBColorSpace;
        this.print.anisotropy = 8;
        this.addPlate(materials);
        this.arbors = this.addTrain(materials);
        this.addBridges(materials);
        this.addBalance(materials);
        this.addRotor(materials);
    }

    private addBalance(materials: WatchMaterials): void {
        const [x, y] = BALANCE_CENTER;
        const rim = new Shape();
        rim.absarc(0, 0, BALANCE_RADIUS, 0, Math.PI * 2, false);
        rim.holes.push(
            ...Array.from({ length: 3 }, (_, index) => {
                const start = (index * Math.PI * 2) / 3;
                return ringSectorPath(
                    0.055,
                    BALANCE_RADIUS - 0.042,
                    start + 0.16,
                    start + (Math.PI * 2) / 3 - 0.16,
                );
            }),
        );
        const parts = [
            plain(extrude(rim, { bevel: 0.006, depth: 0.045 })),
            ...Array.from({ length: 12 }, (_, index) => {
                const angle = (index / 12) * Math.PI * 2;
                const screw = new CylinderGeometry(0.014, 0.014, 0.05, 14);
                screw.translate(0, BALANCE_RADIUS + 0.012, 0);
                screw.rotateZ(angle);
                return plain(screw);
            }),
        ];
        const wheel = shaded(new Mesh(mergeGeometries(parts), materials.gilt));
        this.balance.add(wheel);
        const spring = new Mesh(createHairspring(), materials.hand);
        spring.position.z = -0.035;
        const pivot = new Group();
        pivot.position.set(x, y, 0);
        this.hairspring.add(spring);
        pivot.add(this.balance, this.hairspring);
        const cock = shaded(
            new Mesh(createBalanceCock(), [
                materials.bridge,
                materials.polished,
            ]),
        );
        cock.position.z = -0.085;
        this.balanceLayer.group.add(
            pivot,
            cock,
            ...jewelSetting(materials, x, y, -0.112, 0.042),
            slottedScrew(materials, 0.795, -0.36, -0.112),
        );
    }

    private addBridges(materials: WatchMaterials): void {
        const plates = mergeGeometries(
            [createBarrelBridge(), createTrainBridge()],
            true,
        );
        const bridges = shaded(
            new Mesh(plates, [
                materials.bridge,
                materials.polished,
                materials.bridge,
                materials.polished,
            ]),
        );
        const jewels = this.train.arbors.flatMap((arbor) =>
            jewelSetting(materials, arbor.x, arbor.y, -0.03, 0.036),
        );
        const screws = [
            [-0.78, 0.22],
            [-0.12, 0.81],
            [0.5, 0.66],
            [0.8, 0.2],
            [-0.83, -0.18],
            [-0.36, -0.77],
        ].map(([x = 0, y = 0]) => slottedScrew(materials, x, y, -0.03));
        this.bridgeLayer.group.add(bridges, ...jewels, ...screws);
    }

    private addPlate(materials: WatchMaterials): void {
        const outline = new Shape();
        outline.absarc(0, 0, 0.985, 0, Math.PI * 2, false);
        outline.holes.push(
            circlePath(...BALANCE_CENTER, 0.12),
            circlePath(-0.72, -0.52, 0.05),
            circlePath(0.72, 0.42, 0.05),
        );
        const plate = shaded(
            new Mesh(extrude(outline, { bevel: 0.01, depth: 0.05 }), [
                materials.plate,
                materials.polished,
            ]),
        );
        this.plateLayer.group.add(plate);
    }

    private addRotor(materials: WatchMaterials): void {
        const mass = new Shape();
        mass.absarc(0, 0, 0.92, Math.PI, Math.PI * 2, false);
        mass.absarc(0, 0, 0.7, Math.PI * 2, Math.PI, true);
        mass.closePath();
        const web = new Shape();
        web.absarc(0, 0, 0.72, Math.PI + 0.02, Math.PI * 2 - 0.02, false);
        web.lineTo(0.1, 0.03);
        web.absarc(0, 0, 0.1, 0.2, Math.PI - 0.2, false);
        web.closePath();
        web.holes.push(
            ...[0, 1, 2].map((index) => {
                const span = (Math.PI - 0.5) / 3;
                const start = Math.PI + 0.25 + index * span;
                return ringSectorPath(
                    0.24,
                    0.64,
                    start + 0.06,
                    start + span - 0.06,
                );
            }),
        );
        const heavy = shaded(
            new Mesh(extrude(mass, { bevel: 0.012, depth: 0.06 }), [
                materials.gilt,
                materials.polished,
            ]),
        );
        const plate = shaded(
            new Mesh(extrude(web, { bevel: 0.006, depth: 0.026 }), [
                materials.brushed,
                materials.polished,
            ]),
        );
        const bearing = shaded(
            new Mesh(
                lathe(
                    [
                        [0.0001, -0.036],
                        [0.07, -0.036],
                        [0.078, -0.028],
                        [0.078, 0.02],
                    ],
                    64,
                ),
                materials.polished,
            ),
        );
        const engraving = new Mesh(
            new PlaneGeometry(2, 2),
            new MeshBasicMaterial({
                depthWrite: false,
                map: this.print,
                opacity: 0.92,
                polygonOffset: true,
                polygonOffsetFactor: -2,
                transparent: true,
            }),
        );
        engraving.rotation.set(Math.PI, 0, 0);
        engraving.position.z = -0.0325;
        this.rotor.add(heavy, plate, bearing, engraving);
        this.rotorLayer.group.add(this.rotor);
    }

    private addTrain(materials: WatchMaterials): MovingArbor[] {
        return this.train.arbors.map((arbor, index) => {
            const group = new MovingPart();
            group.position.set(
                arbor.x,
                arbor.y,
                index % 2 === 0 ? 0.012 : -0.024,
            );
            const isEscape = index === this.train.arbors.length - 1;
            const wheel = shaded(
                new Mesh(
                    isEscape ? createEscapeWheel(arbor) : createWheel(arbor),
                    [materials.gilt, materials.polished],
                ),
            );
            group.add(wheel);
            if (arbor.pinionTeeth > 0) {
                const leaves = polygonShape(
                    gearOutline(MOVEMENT_GEAR_MODULE, arbor.pinionTeeth),
                );
                const pinion = shaded(
                    new Mesh(
                        extrude(leaves, { bevel: 0, depth: 0.075 }),
                        materials.polished,
                    ),
                );
                group.add(pinion);
            }
            this.trainLayer.group.add(group);
            return { baseline: 0, group };
        });
    }

    get layers(): readonly ExplodedLayer[] {
        return [
            this.balanceLayer,
            this.bridgeLayer,
            this.plateLayer,
            this.rotorLayer,
            this.trainLayer,
        ];
    }

    applyPalette(palette: StagePalette): void {
        const context = context2d(this.canvas);
        const middle = ROTOR_PRINT_SIZE / 2;
        const text = 'SADRA SHAMELI   ·   TRADER   ·   ENGINEER';
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, ROTOR_PRINT_SIZE, ROTOR_PRINT_SIZE);
        context.translate(middle, middle);
        context.fillStyle = `#${palette.ground.getHexString()}`;
        context.font = `500 30px ${this.fonts.mono}`;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        const step = 0.066;
        const start = (-(text.length - 1) / 2) * step;
        for (const [index, letter] of Array.from(text).entries()) {
            context.save();
            context.rotate(start + index * step);
            context.fillText(letter, 0, -middle * 0.8);
            context.restore();
        }
        this.print.needsUpdate = true;
    }

    dispose(): void {
        this.print.dispose();
    }

    advance(seconds: number, travel: number): void {
        this.balance.rotation.z += seconds * BALANCE_SPEED;
        this.hairspring.rotation.z = this.balance.rotation.z;
        this.rotor.rotation.z += seconds * ROTOR_SPEED + travel * ROTOR_TRAVEL;
        const angles = this.drive.advance(seconds, travel);
        for (const [index, arbor] of this.arbors.entries())
            arbor.group.rotation.z = arbor.baseline + (angles[index] ?? 0);
    }
}

function createBalanceCock(): BufferGeometry {
    const [x, y] = BALANCE_CENTER;
    const shape = new Shape();
    shape.absarc(x, y, 0.075, Math.PI * 0.55, Math.PI * 1.45, false);
    shape.bezierCurveTo(x + 0.16, y - 0.09, x + 0.22, y - 0.12, 0.8, -0.53);
    shape.absarc(0, 0, 0.96, -0.585, -0.22, false);
    shape.bezierCurveTo(0.8, -0.24, x + 0.2, y + 0.13, x + 0.08, y + 0.085);
    shape.closePath();
    return extrude(shape, { bevel: 0.014, bevelSegments: 3, depth: 0.05 });
}

function createBarrelBridge(): BufferGeometry {
    const shape = new Shape();
    shape.absarc(0, 0, 0.955, 0.62, Math.PI * 0.965, false);
    shape.bezierCurveTo(-0.78, 0.04, -0.7, -0.02, -0.55, 0);
    shape.bezierCurveTo(-0.28, 0.06, -0.2, 0.2, -0.1, 0.36);
    shape.bezierCurveTo(0, 0.52, 0.3, 0.5, 0.44, 0.47);
    shape.closePath();
    shape.holes.push(circlePath(-0.4, 0.36, 0.17));
    return extrude(shape, { bevel: 0.014, bevelSegments: 3, depth: 0.05 });
}

function createEscapeWheel(arbor: GearArbor): BufferGeometry {
    const teeth = 18;
    const tip = pitchRadius(MOVEMENT_GEAR_MODULE, arbor.wheelTeeth);
    const root = tip * 0.8;
    const step = (Math.PI * 2) / teeth;
    const points = Array.from({ length: teeth }, (_, tooth) => {
        const angle = tooth * step;
        return [
            [angle, root],
            [angle + step * 0.56, tip],
            [angle + step * 0.66, tip],
            [angle + step * 0.5, root],
        ].map(([theta = 0, radius = 0]): OutlinePoint => [
            Math.cos(theta) * radius,
            Math.sin(theta) * radius,
        ]);
    }).flat();
    const shape = polygonShape(points);
    shape.holes.push(...spokeWindows(0.03, root - 0.022, 4));
    return extrude(shape, { bevel: 0, depth: 0.02 });
}

function createHairspring(): BufferGeometry {
    const turns = 7;
    const points = Array.from({ length: turns * 18 + 1 }, (_, index) => {
        const share = index / (turns * 18);
        const angle = share * turns * Math.PI * 2;
        const radius = 0.035 + share * 0.125;
        return new Vector3(
            Math.cos(angle) * radius,
            Math.sin(angle) * radius,
            0,
        );
    });
    return new TubeGeometry(new CatmullRomCurve3(points), 420, 0.0028, 5);
}

function createTrainBridge(): BufferGeometry {
    const shape = new Shape();
    shape.absarc(0, 0, 0.955, Math.PI * 1.02, Math.PI * 1.43, false);
    shape.bezierCurveTo(-0.14, -0.72, 0, -0.62, 0.08, -0.5);
    shape.bezierCurveTo(0.14, -0.26, 0.24, -0.12, 0.44, -0.1);
    shape.bezierCurveTo(0.66, -0.12, 0.82, -0.16, 0.94, -0.12);
    shape.absarc(0, 0, 0.95, -0.12, 0.53, false);
    shape.bezierCurveTo(0.42, 0.36, 0.14, 0.44, 0.02, 0.28);
    shape.bezierCurveTo(-0.08, 0.12, -0.16, -0.06, -0.44, -0.1);
    shape.bezierCurveTo(-0.66, -0.13, -0.8, -0.08, -0.952, -0.06);
    shape.closePath();
    return extrude(shape, { bevel: 0.014, bevelSegments: 3, depth: 0.05 });
}

function createWheel(arbor: GearArbor): BufferGeometry {
    const outer = pitchRadius(MOVEMENT_GEAR_MODULE, arbor.wheelTeeth);
    const shape = polygonShape(
        gearOutline(MOVEMENT_GEAR_MODULE, arbor.wheelTeeth),
    );
    shape.holes.push(...spokeWindows(0.05, outer - 0.065, SPOKES));
    return extrude(shape, { bevel: 0.003, bevelSegments: 1, depth: 0.024 });
}

function jewelSetting(
    materials: WatchMaterials,
    x: number,
    y: number,
    z: number,
    radius: number,
): Mesh[] {
    const stone = new Mesh(
        lathe(
            [
                [0.008, -0.004],
                [radius * 0.55, -0.012],
                [radius * 0.92, -0.008],
                [radius, 0.004],
            ],
            40,
        ),
        materials.jewel,
    );
    const chaton = new Mesh(
        new TorusGeometry(radius * 1.22, radius * 0.26, 10, 44),
        materials.gilt,
    );
    for (const mesh of [stone, chaton]) mesh.position.set(x, y, z);
    return [stone, chaton];
}

function plain(geometry: BufferGeometry): BufferGeometry {
    const loose = geometry.index === null ? geometry : geometry.toNonIndexed();
    loose.clearGroups();
    return loose;
}

function shaded(mesh: Mesh): Mesh {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

function slottedScrew(
    materials: WatchMaterials,
    x: number,
    y: number,
    z: number,
): Mesh {
    const head = new Shape();
    head.absarc(0, 0, 0.036, 0.16, Math.PI - 0.16, false);
    head.lineTo(-0.0355, 0.006);
    head.lineTo(0.0355, 0.006);
    head.closePath();
    const upper = extrude(head, { bevel: 0.003, depth: 0.022 });
    const lower = upper.clone().rotateZ(Math.PI);
    const screw = new Mesh(
        mergeGeometries([plain(upper), plain(lower)]),
        materials.polished,
    );
    screw.rotation.z = x * 7 + y * 3;
    screw.position.set(x, y, z);
    return screw;
}

function spokeWindows(inner: number, outer: number, count: number) {
    const step = (Math.PI * 2) / count;
    return Array.from({ length: count }, (_, index) =>
        ringSectorPath(
            inner,
            outer,
            index * step + 0.13,
            (index + 1) * step - 0.13,
        ),
    );
}
