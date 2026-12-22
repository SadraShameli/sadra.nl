import {
    BufferGeometry,
    CanvasTexture,
    CatmullRomCurve3,
    Float32BufferAttribute,
    Mesh,
    MeshPhysicalMaterial,
    RepeatWrapping,
    SRGBColorSpace,
    Vector3,
} from 'three';

import { context2d } from '~/lib/site/stage/StageCanvas';
import { type StagePalette } from '~/lib/site/stage/StagePalette';
import { ColorMode } from '~/lib/theme';

import { type GroundSpot } from './ConeCourse';

const HALF_WIDTH = 1.35;
const STEPS = 640;
const DASH_LENGTH = 1.9;
const MAP_LENGTH = 256;
const MAP_WIDTH = 512;
const SEARCH_ROUNDS = 24;
const ROAD_HEIGHT = 0.006;

export interface RoadSpot {
    readonly bend: number;
    readonly heading: number;
    readonly position: Vector3;
}

export class Road {
    private readonly canvas = document.createElement('canvas');
    private readonly curve: CatmullRomCurve3;
    private readonly map = new CanvasTexture(this.canvas);
    readonly length: number;
    readonly mesh: Mesh;

    constructor(points: readonly GroundSpot[]) {
        this.curve = new CatmullRomCurve3(
            points.map(([x, z]) => new Vector3(x, 0, z)),
        );
        this.curve.arcLengthDivisions = STEPS;
        this.length = this.curve.getLength();
        this.canvas.width = MAP_WIDTH;
        this.canvas.height = MAP_LENGTH;
        this.map.colorSpace = SRGBColorSpace;
        this.map.wrapT = RepeatWrapping;
        this.map.anisotropy = 16;
        this.mesh = new Mesh(
            this.createStrip(),
            new MeshPhysicalMaterial({
                map: this.map,
                metalness: 0,
                roughness: 0.94,
                specularIntensity: 0.3,
            }),
        );
        this.mesh.receiveShadow = true;
    }

    private createStrip(): BufferGeometry {
        const positions: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];
        for (let step = 0; step <= STEPS; step++) {
            const share = step / STEPS;
            const { x, z } = this.curve.getPointAt(share);
            const tangent = this.curve.getTangentAt(share);
            for (const side of [-1, 1]) {
                positions.push(
                    x - tangent.z * HALF_WIDTH * side,
                    ROAD_HEIGHT,
                    z + tangent.x * HALF_WIDTH * side,
                );
                uvs.push((side + 1) / 2, (share * this.length) / DASH_LENGTH);
            }
            if (step === STEPS) continue;
            const corner = step * 2;
            indices.push(
                corner,
                corner + 1,
                corner + 2,
                corner + 1,
                corner + 3,
                corner + 2,
            );
        }
        const strip = new BufferGeometry();
        strip.setAttribute(
            'position',
            new Float32BufferAttribute(positions, 3),
        );
        strip.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
        strip.setIndex(indices);
        strip.computeVertexNormals();
        return strip;
    }

    applyPalette(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        const context = context2d(this.canvas);
        context.fillStyle = isNight ? '#0a0807' : '#8f8b87';
        context.fillRect(0, 0, MAP_WIDTH, MAP_LENGTH);
        context.fillStyle = isNight ? '#bfa983' : '#f6efe2';
        for (const x of [16, MAP_WIDTH - 24])
            context.fillRect(x, 0, 8, MAP_LENGTH);
        context.fillRect(MAP_WIDTH / 2 - 5, 0, 10, MAP_LENGTH * 0.42);
        this.map.needsUpdate = true;
    }

    at(distance: number): RoadSpot {
        const share = Math.min(1, Math.max(0, distance / this.length));
        const ahead = Math.min(1, share + 0.012);
        const tangent = this.curve.getTangentAt(share);
        const next = this.curve.getTangentAt(ahead);
        return {
            bend: Math.atan2(
                tangent.x * next.z - tangent.z * next.x,
                tangent.dot(next),
            ),
            heading: -Math.atan2(tangent.z, tangent.x),
            position: this.curve.getPointAt(share),
        };
    }

    dispose(): void {
        this.map.dispose();
    }

    distanceAt(x: number): number {
        let low = 0;
        let high = 1;
        for (let round = 0; round < SEARCH_ROUNDS; round++) {
            const middle = (low + high) / 2;
            if (this.curve.getPointAt(middle).x < x) low = middle;
            else high = middle;
        }
        return low * this.length;
    }
}
