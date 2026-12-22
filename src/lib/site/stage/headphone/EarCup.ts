import {
    type BufferGeometry,
    CylinderGeometry,
    Group,
    Mesh,
    type MeshPhysicalMaterial,
    Shape,
} from 'three';
import {
    mergeGeometries,
    toCreasedNormals,
} from 'three/addons/utils/BufferGeometryUtils.js';

import { ExplodedLayer } from '~/lib/site/stage/ExplodedLayer';
import { type OutlinePoint } from '~/lib/site/stage/GearTrain';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import { extrude, lathe, polygonHole } from '~/lib/site/stage/StageGeometry';

import { type HeadphoneMaterials } from './HeadphoneMaterials';

const CREASE_RADIANS = 0.5;
const GRILLE_RINGS = [
    { count: 1, radius: 0 },
    { count: 6, radius: 0.085 },
    { count: 12, radius: 0.17 },
    { count: 18, radius: 0.255 },
] as const;
const HOLE_CORNERS = 14;
const BOLT_COUNT = 6;

const PAD_PROFILE: readonly OutlinePoint[] = [
    [0.24, 0],
    [0.225, -0.05],
    [0.235, -0.13],
    [0.28, -0.185],
    [0.35, -0.205],
    [0.43, -0.195],
    [0.495, -0.15],
    [0.515, -0.08],
    [0.505, 0],
    [0.24, 0],
];
const HOUSING_PROFILE: readonly OutlinePoint[] = [
    [0.46, 0.14],
    [0.46, 0],
    [0.5, 0],
    [0.512, 0.012],
    [0.512, 0.07],
    [0.485, 0.085],
    [0.485, 0.11],
    [0.512, 0.125],
    [0.512, 0.2],
    [0.495, 0.222],
    [0.44, 0.24],
    [0.36, 0.37],
    [0.345, 0.385],
    [0.3, 0.385],
    [0.285, 0.37],
    [0.285, 0.33],
    [0.0001, 0.33],
];
const CAP_PROFILE: readonly OutlinePoint[] = [
    [0.0001, -0.02],
    [0.27, -0.02],
    [0.27, 0.04],
    [0.255, 0.058],
    [0.215, 0.058],
    [0.195, 0.03],
    [0.0001, 0.022],
];
const CONE_PROFILE: readonly OutlinePoint[] = [
    [0.4, 0],
    [0.37, -0.022],
    [0.34, 0],
    [0.13, 0.12],
    [0.09, 0.085],
    [0.0001, 0.06],
];
const BASKET_PROFILE: readonly OutlinePoint[] = [
    [0.43, -0.012],
    [0.43, 0.03],
    [0.38, 0.04],
    [0.2, 0.15],
    [0.2, 0.24],
    [0.185, 0.255],
    [0.0001, 0.255],
];

export class EarCup {
    private readonly layers: readonly ExplodedLayer[];
    readonly group = new MovingPart();

    constructor(materials: HeadphoneMaterials) {
        this.layers = [
            layer(-0.01, -0.24, turned(PAD_PROFILE, materials.foam)),
            layer(0.02, 0.06, createGrille(materials)),
            layer(0.04, 0.3, createDriver(materials)),
            layer(0, 0.62, createHousing(materials)),
            layer(0.35, 1.22, turned(CAP_PROFILE, materials.dark)),
            layer(0.4, 1.44, createBolts(materials)),
        ];
        this.group.add(...this.layers.map(({ group }) => group));
    }

    open(share: number): void {
        for (const part of this.layers) part.spread(share);
    }
}

function createBolts(materials: HeadphoneMaterials): Mesh {
    const bolts = Array.from({ length: BOLT_COUNT }, (_, index) => {
        const angle = (index / BOLT_COUNT) * Math.PI * 2;
        const head = new CylinderGeometry(0.02, 0.02, 0.024, 6);
        const shaft = new CylinderGeometry(0.009, 0.009, 0.12, 10);
        shaft.translate(0, -0.07, 0);
        return mergeGeometries([head, shaft])
            .rotateX(Math.PI / 2)
            .translate(Math.cos(angle) * 0.235, Math.sin(angle) * 0.235, 0.012);
    });
    return shaded(mergeGeometries(bolts), materials.steel);
}

function createDriver(materials: HeadphoneMaterials): Group {
    const coil = new CylinderGeometry(0.135, 0.135, 0.075, 48);
    coil.rotateX(Math.PI / 2);
    coil.translate(0, 0, 0.14);
    const terminals = [-0.05, 0.05].map((x) =>
        new CylinderGeometry(0.014, 0.014, 0.06, 12)
            .rotateX(Math.PI / 2)
            .translate(x, 0.1, 0.27),
    );
    const driver = new Group();
    driver.add(
        turned(CONE_PROFILE, materials.membrane),
        turned(BASKET_PROFILE, materials.steel),
        shaded(coil, materials.copper),
        shaded(mergeGeometries(terminals), materials.copper),
    );
    return driver;
}

function createGrille(materials: HeadphoneMaterials): Mesh {
    const plate = new Shape();
    plate.absarc(0, 0, 0.44, 0, Math.PI * 2, false);
    for (const { count, radius } of GRILLE_RINGS)
        for (let index = 0; index < count; index++) {
            const angle = (index / count) * Math.PI * 2;
            plate.holes.push(
                polygonHole(
                    Math.cos(angle) * radius,
                    Math.sin(angle) * radius,
                    0.027,
                    HOLE_CORNERS,
                ),
            );
        }
    return shaded(
        extrude(plate, { bevel: 0.004, depth: 0.022 }),
        materials.dark,
    );
}

function createHousing(materials: HeadphoneMaterials): Group {
    const housing = new Group();
    const socket = new CylinderGeometry(0.035, 0.035, 0.14, 24);
    socket.translate(0, -0.54, 0.11);
    const lug = new CylinderGeometry(0.06, 0.07, 0.1, 32);
    lug.translate(0, 0.53, 0.11);
    const liner = new CylinderGeometry(0.465, 0.465, 0.02, 96);
    liner.rotateX(Math.PI / 2);
    liner.translate(0, 0, 0.13);
    housing.add(
        turned(HOUSING_PROFILE, materials.steel),
        shaded(mergeGeometries([socket, lug, liner]), materials.dark),
    );
    return housing;
}

function layer(
    rest: number,
    exploded: number,
    part: Group | Mesh,
): ExplodedLayer {
    const result = new ExplodedLayer(rest, exploded);
    result.group.add(part);
    return result;
}

function shaded(geometry: BufferGeometry, material: MeshPhysicalMaterial) {
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

function turned(
    profile: readonly OutlinePoint[],
    material: MeshPhysicalMaterial,
): Mesh {
    return shaded(
        toCreasedNormals(lathe(profile, 128), CREASE_RADIANS),
        material,
    );
}
