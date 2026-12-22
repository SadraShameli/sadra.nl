import {
    AdditiveBlending,
    CanvasTexture,
    Mesh,
    MeshBasicMaterial,
    NormalBlending,
    PlaneGeometry,
    SRGBColorSpace,
} from 'three';

import { MovingPart } from '~/lib/site/stage/MovingPart';
import {
    context2d,
    squareCanvas,
    type StageCanvas,
    type StageContext,
} from '~/lib/site/stage/StageCanvas';
import { type StagePalette } from '~/lib/site/stage/StagePalette';
import { ColorMode } from '~/lib/theme';

import { type GroundSpot } from './ConeCourse';

const SIZE = 512;
const HALF = SIZE / 2;
const POOL_SIZE = 15;
const SCAN_SIZE = 7;
const BEAM_LENGTH = 7;
const BEAM_SPREAD = 0.34;
const SCAN_COLOR = '196 138 78';

export class GroundLights {
    private readonly beam = decal(drawBeam);
    private readonly pool = decal(drawPool);
    private readonly scan = decal(drawScan);
    private readonly scanner: Mesh;
    readonly pools = new MovingPart();
    readonly robot = new MovingPart();

    constructor(spots: readonly GroundSpot[]) {
        for (const [x, z] of spots) {
            const pool = flat(POOL_SIZE, POOL_SIZE, this.pool);
            pool.position.set(x, 0.002, z);
            this.pools.add(pool);
        }
        this.scanner = flat(SCAN_SIZE, SCAN_SIZE, this.scan);
        this.scanner.position.set(0.16, 0.016, 0);
        const beam = flat(BEAM_LENGTH, BEAM_LENGTH * 0.72, this.beam);
        beam.position.set(1.5 + BEAM_LENGTH / 2, 0.012, 0);
        this.robot.add(this.scanner, beam);
    }

    applyPalette(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.pool.opacity = isNight ? 0.2 : 0;
        this.beam.opacity = isNight ? 0.42 : 0.05;
        this.scan.blending = isNight ? AdditiveBlending : NormalBlending;
        this.scan.needsUpdate = true;
        this.scan.opacity = isNight ? 0.5 : 0.42;
    }

    dispose(): void {
        for (const { map } of [this.beam, this.pool, this.scan]) map?.dispose();
    }

    turn(angle: number): void {
        this.scanner.rotation.z = -angle;
    }
}

function createLamp(y: number): StageCanvas {
    const canvas = squareCanvas(SIZE);
    const context = context2d(canvas);
    const width = BEAM_SPREAD / Math.PI;
    const wedge = context.createConicGradient(-BEAM_SPREAD, 0, y);
    wedge.addColorStop(0, 'rgb(255 206 150 / 0)');
    wedge.addColorStop(width * 0.35, 'rgb(255 206 150 / 0.85)');
    wedge.addColorStop(width * 0.65, 'rgb(255 206 150 / 0.85)');
    wedge.addColorStop(width, 'rgb(255 206 150 / 0)');
    context.fillStyle = wedge;
    context.fillRect(0, 0, SIZE, SIZE);
    context.globalCompositeOperation = 'destination-in';
    const reach = context.createRadialGradient(0, y, 4, 0, y, SIZE * 0.92);
    reach.addColorStop(0, 'rgb(0 0 0 / 1)');
    reach.addColorStop(0.35, 'rgb(0 0 0 / 0.38)');
    reach.addColorStop(1, 'rgb(0 0 0 / 0)');
    context.fillStyle = reach;
    context.fillRect(0, 0, SIZE, SIZE);
    return canvas;
}

function decal(draw: (context: StageContext) => void): MeshBasicMaterial {
    const canvas = squareCanvas(SIZE);
    draw(context2d(canvas));
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return new MeshBasicMaterial({
        blending: AdditiveBlending,
        depthWrite: false,
        fog: false,
        map,
        transparent: true,
    });
}

function drawBeam(context: StageContext): void {
    for (const lamp of [0.42, 0.58])
        context.drawImage(createLamp(SIZE * lamp), 0, 0);
}

function drawPool(context: StageContext): void {
    const glow = context.createRadialGradient(HALF, HALF, 0, HALF, HALF, HALF);
    glow.addColorStop(0, 'rgb(255 206 150 / 1)');
    glow.addColorStop(0.4, 'rgb(255 196 138 / 0.42)');
    glow.addColorStop(1, 'rgb(255 190 130 / 0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, SIZE, SIZE);
}

function drawScan(context: StageContext): void {
    const sweep = context.createConicGradient(0, HALF, HALF);
    sweep.addColorStop(0, `rgb(${SCAN_COLOR} / 0.5)`);
    sweep.addColorStop(0.22, `rgb(${SCAN_COLOR} / 0)`);
    sweep.addColorStop(1, `rgb(${SCAN_COLOR} / 0)`);
    context.fillStyle = sweep;
    context.beginPath();
    context.arc(HALF, HALF, HALF - 6, 0, Math.PI * 2);
    context.fill();
    context.globalCompositeOperation = 'destination-in';
    const fade = context.createRadialGradient(HALF, HALF, 40, HALF, HALF, HALF);
    fade.addColorStop(0, 'rgb(0 0 0 / 1)');
    fade.addColorStop(1, 'rgb(0 0 0 / 0)');
    context.fillStyle = fade;
    context.fillRect(0, 0, SIZE, SIZE);
}

function flat(width: number, depth: number, material: MeshBasicMaterial): Mesh {
    const mesh = new Mesh(new PlaneGeometry(width, depth), material);
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
}
