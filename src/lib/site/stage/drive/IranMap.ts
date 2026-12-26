import {
    CatmullRomCurve3,
    CylinderGeometry,
    type InstancedMesh,
    Matrix4,
    type Mesh,
    MeshBasicMaterial,
    QuadraticBezierCurve3,
    SphereGeometry,
    TubeGeometry,
    Vector3,
} from 'three';

import { MovingPart } from '~/lib/site/stage/MovingPart';
import { PlainFinish } from '~/lib/site/stage/PlainFinish';
import { extrude, polygonShape } from '~/lib/site/stage/StageGeometry';
import { type StagePalette } from '~/lib/site/stage/StagePalette';
import { ColorMode } from '~/lib/theme';

import iranOutline from './iranOutline.json';
import { copies, solid } from './solids';

const CENTRE_LONGITUDE = 53.7;
const SOUTH = 25.1;
const PARALLEL_SCALE = Math.cos((32.4 * Math.PI) / 180);
const UNITS_PER_DEGREE = 0.2;
const THICKNESS = 0.16;
const FACE = THICKNESS / 2;
const BORDER_RADIUS = 0.011;
const ARC_HEIGHT = 0.09;
const ARC_STEPS = 28;
const PULSE_SPEED = 0.32;
const FULL_TURN = Math.PI * 2;

type Place = readonly [longitude: number, latitude: number];

const TEHRAN: Place = [51.4, 35.7];
const CITIES: readonly Place[] = [
    [46.3, 38.07],
    [49.59, 37.27],
    [59.6, 36.3],
    [47.07, 34.32],
    [51.67, 32.65],
    [59.22, 32.87],
    [54.37, 31.9],
    [48.67, 31.32],
    [57.07, 30.28],
    [52.53, 29.6],
    [60.87, 29.5],
    [56.27, 27.2],
];

const BORDER = iranOutline.map(([longitude = 0, latitude = 0]) =>
    spotOf([longitude, latitude]),
);

export class IranMap {
    private readonly edge = new PlainFinish('#d9d9d9', 0.2, 0.4);
    private readonly face = new PlainFinish('#4a4a4a', 0.1, 0.55);
    private readonly light = new MeshBasicMaterial({ color: '#ffffff' });
    private readonly place = new Matrix4();
    private readonly pulses: InstancedMesh;
    private readonly roads: readonly QuadraticBezierCurve3[];
    readonly group = new MovingPart();

    constructor() {
        this.roads = CITIES.map((city) => roadBetween(TEHRAN, city));
        this.pulses = copies(
            new SphereGeometry(0.026, 12, 10),
            this.light,
            this.roads.map(() => [0, 0, FACE] as const),
        );
        this.pulses.frustumCulled = false;
        this.group.add(
            this.createLand(),
            this.createBorder(),
            ...this.roads.map((road) => this.createRoad(road)),
            unshaded(this.createCities()),
            unshaded(this.createCapital()),
            unshaded(this.pulses),
        );
    }

    private createBorder(): Mesh {
        const line = new CatmullRomCurve3(
            BORDER.map((spot) => new Vector3(...spot)),
            true,
        );
        const wire = new TubeGeometry(
            line,
            BORDER.length * 2,
            BORDER_RADIUS,
            5,
            true,
        );
        return unshaded(solid(wire, this.light));
    }

    private createCapital(): Mesh {
        const capital = solid(
            new CylinderGeometry(0.075, 0.075, 0.05, 32).rotateX(Math.PI / 2),
            this.light,
        );
        capital.position.set(...spotOf(TEHRAN));
        return capital;
    }

    private createCities(): InstancedMesh {
        const pin = new CylinderGeometry(0.036, 0.036, 0.03, 24);
        pin.rotateX(Math.PI / 2);
        return copies(
            pin,
            this.light,
            CITIES.map((city) => spotOf(city)),
        );
    }

    private createLand(): Mesh {
        const border = BORDER.map(([x, y]) => [x, y] as const);
        const land = solid(
            extrude(polygonShape(border), { bevel: 0, depth: THICKNESS }),
            this.face,
        );
        return Object.assign(land, { material: [this.face, this.edge] });
    }

    private createRoad(road: QuadraticBezierCurve3): Mesh {
        const wire = new TubeGeometry(road, ARC_STEPS, 0.007, 6);
        return unshaded(solid(wire, this.light));
    }

    applyPalette(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.light.color.set(isNight ? '#ffffff' : '#f4f4f4');
    }

    pulse(elapsedSeconds: number): void {
        for (const [index, road] of this.roads.entries()) {
            const share = (elapsedSeconds * PULSE_SPEED + index * 0.381966) % 1;
            const { x, y, z } = road.getPoint(share);
            const size = Math.sin(share * Math.PI);
            this.pulses.setMatrixAt(
                index,
                this.place.makeScale(size, size, size).setPosition(x, y, z),
            );
        }
        this.pulses.instanceMatrix.needsUpdate = true;
    }

    sway(elapsedSeconds: number): void {
        this.group.rotation.y =
            Math.sin((elapsedSeconds * FULL_TURN) / 9) * 0.07;
    }
}

function roadBetween(from: Place, to: Place): QuadraticBezierCurve3 {
    const start = new Vector3(...spotOf(from));
    const end = new Vector3(...spotOf(to));
    const middle = start.clone().lerp(end, 0.5);
    middle.z += ARC_HEIGHT + start.distanceTo(end) * 0.16;
    return new QuadraticBezierCurve3(start, middle, end);
}

function spotOf([longitude, latitude]: Place): [number, number, number] {
    return [
        (longitude - CENTRE_LONGITUDE) * PARALLEL_SCALE * UNITS_PER_DEGREE,
        (latitude - SOUTH) * UNITS_PER_DEGREE,
        FACE,
    ];
}

function unshaded<Part extends Mesh>(mesh: Part): Part {
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    return mesh;
}
