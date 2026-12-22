import {
    BufferGeometry,
    CylinderGeometry,
    Float32BufferAttribute,
    type Material,
    MathUtils,
    Mesh,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import { type NyseBell } from '~/lib/site/NyseBell';
import { ExplodedLayer } from '~/lib/site/stage/ExplodedLayer';
import { mix } from '~/lib/site/stage/MotionTrack';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import { lathe } from '~/lib/site/stage/StageGeometry';

import { type WatchMaterials } from './WatchMaterials';

const BEATS_PER_SECOND = 6;
const DEGREES_PER_SECOND = 6;
const PRESENTATION_HOUR_DEGREES = 304;
const PRESENTATION_MINUTE_DEGREES = 54;

interface HandSize {
    readonly length: number;
    readonly shoulder: number;
    readonly tail: number;
    readonly width: number;
}

export class WatchHands {
    private readonly hour = new MovingPart();
    private readonly minute = new MovingPart();
    private readonly second = new MovingPart();
    readonly hourLayer = new ExplodedLayer(0.105, 1.5);
    readonly minuteLayer = new ExplodedLayer(0.135, 1.75);
    readonly secondLayer = new ExplodedLayer(0.16, 2);

    constructor(materials: WatchMaterials) {
        this.hour.add(
            shadowed(
                createFacetedHand({
                    length: 0.5,
                    shoulder: 0.15,
                    tail: 0.12,
                    width: 0.052,
                }),
                materials.hand,
            ),
        );
        this.minute.add(
            shadowed(
                createFacetedHand({
                    length: 0.8,
                    shoulder: 0.2,
                    tail: 0.14,
                    width: 0.04,
                }),
                materials.hand,
            ),
        );
        this.second.add(shadowed(createSecondHand(), materials.gilt));
        this.hourLayer.group.add(this.hour);
        this.minuteLayer.group.add(this.minute);
        this.secondLayer.group.add(this.second);
    }

    get layers(): readonly ExplodedLayer[] {
        return [this.hourLayer, this.minuteLayer, this.secondLayer];
    }

    show(bell: NyseBell, secondShare: number, arrival: number): void {
        const beat = Math.floor(secondShare * BEATS_PER_SECOND);
        const seconds =
            bell.secondHandDegrees +
            (beat / BEATS_PER_SECOND) * DEGREES_PER_SECOND;
        this.hour.rotation.z = turn(
            PRESENTATION_HOUR_DEGREES,
            bell.hourHandDegrees,
            arrival,
        );
        this.minute.rotation.z = turn(
            PRESENTATION_MINUTE_DEGREES,
            bell.minuteHandDegrees,
            arrival,
        );
        this.second.rotation.z = turn(0, seconds, arrival);
    }
}

function createFacetedHand({
    length,
    shoulder,
    tail,
    width,
}: HandSize): BufferGeometry {
    const ridge = 0.022;
    const outline = [
        [0, length],
        [-width, shoulder],
        [-width * 0.45, -tail],
        [width * 0.45, -tail],
        [width, shoulder],
    ] as const;
    const spine = [
        [0, length, 0],
        [0, shoulder, ridge],
        [0, -tail, ridge * 0.4],
    ] as const;
    const left = [outline[0], outline[1], outline[2]] as const;
    const right = [outline[0], outline[4], outline[3]] as const;
    const positions: number[] = [];
    const push = (
        ...points: readonly (readonly [number, number, number])[]
    ) => {
        positions.push(...points.flat());
    };
    const lift = ([x, y]: readonly [number, number]) => [x, y, 0] as const;
    push(lift(left[0]), lift(left[1]), spine[1]);
    push(spine[1], lift(left[1]), lift(left[2]));
    push(spine[1], lift(left[2]), spine[2]);
    push(lift(right[0]), spine[1], lift(right[1]));
    push(spine[1], lift(right[2]), lift(right[1]));
    push(spine[1], spine[2], lift(right[2]));
    push(lift(left[2]), lift(right[2]), spine[2]);
    push(lift(left[0]), lift(right[1]), lift(left[1]));
    push(lift(left[1]), lift(right[1]), lift(right[2]));
    push(lift(left[1]), lift(right[2]), lift(left[2]));
    const blade = new BufferGeometry();
    blade.setAttribute('position', new Float32BufferAttribute(positions, 3));
    blade.computeVertexNormals();
    const hub = withoutUv(
        lathe(
            [
                [0.055, -0.004],
                [0.055, 0.014],
                [0.045, 0.024],
                [0.0001, 0.026],
            ],
            48,
        ),
    );
    return mergeGeometries([blade, hub]);
}

function createSecondHand(): BufferGeometry {
    const needle = new CylinderGeometry(0.0035, 0.008, 1.08, 10);
    needle.translate(0, 0.33, 0);
    const counterweight = new CylinderGeometry(0.03, 0.03, 0.014, 32);
    counterweight.rotateX(Math.PI / 2);
    counterweight.translate(0, -0.21, 0);
    const cap = new CylinderGeometry(0.036, 0.04, 0.03, 40);
    cap.rotateX(Math.PI / 2);
    return mergeGeometries([needle, counterweight, cap]);
}

function shadowed(geometry: BufferGeometry, material: Material): Mesh {
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = true;
    return mesh;
}

function turn(from: number, to: number, share: number): number {
    return -MathUtils.degToRad(mix(from, to, share));
}

function withoutUv(geometry: BufferGeometry): BufferGeometry {
    const plain = geometry.toNonIndexed();
    plain.deleteAttribute('uv');
    return plain;
}
