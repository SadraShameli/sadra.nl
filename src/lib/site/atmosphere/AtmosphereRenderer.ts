import { SeededRandom } from '~/lib/site/DecorativeSeries';

import { DUST_VERTEX_SHADER, TERRAIN_VERTEX_SHADER } from './AtmosphereShaders';
import { clearCanvas, pixelRatio, PointCloud } from './PointCloud';

const SEED = 24;
const DUST_COUNT = 3200;
const BAND_SHARE = 0.45;
const TERRAIN_COLUMNS = 190;
const TERRAIN_ROWS = 80;
const UNIFORMS = [
    'uTime',
    'uScroll',
    'uAspect',
    'uPixels',
    'uTerrain',
    'uPointer',
    'uInk',
    'uStrength',
] as const;

export interface AtmosphereFrame {
    readonly floor: number;
    readonly ink: number;
    readonly pointer: readonly [number, number];
    readonly scroll: number;
    readonly seconds: number;
    readonly strength: number;
    readonly terrain: number;
}

type UniformName = (typeof UNIFORMS)[number];

export class AtmosphereRenderer {
    private readonly dust: PointCloud<UniformName>;
    private readonly terrain: PointCloud<UniformName>;

    constructor(
        private readonly canvas: HTMLCanvasElement,
        private readonly gl: WebGL2RenderingContext,
    ) {
        this.dust = new PointCloud(gl, {
            attribute: 'aSeed',
            points: dustSeeds(),
            size: 4,
            uniforms: UNIFORMS,
            vertexShader: DUST_VERTEX_SHADER,
        });
        this.terrain = new PointCloud(gl, {
            attribute: 'aSpot',
            points: terrainSpots(),
            size: 2,
            uniforms: UNIFORMS,
            vertexShader: TERRAIN_VERTEX_SHADER,
        });
    }

    dispose(): void {
        this.dust.dispose();
        this.terrain.dispose();
    }

    draw(frame: AtmosphereFrame): void {
        const { canvas, gl } = this;
        clearCanvas(canvas, gl);
        const { height, width } = canvas;
        const uniforms = {
            uAspect: width / height,
            uInk: frame.ink,
            uPixels: pixelRatio(),
            uPointer: frame.pointer,
            uScroll: frame.scroll,
            uStrength: frame.strength,
            uTerrain: frame.terrain,
            uTime: frame.seconds,
        };
        const floorPixels = Math.max(0, frame.floor * pixelRatio());
        const floor = Math.round(Math.min(height, floorPixels));
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, height - floor, width, floor);
        this.dust.draw(uniforms);
        gl.disable(gl.SCISSOR_TEST);
        if (frame.terrain > 0) this.terrain.draw(uniforms);
    }
}

function dustSeeds(): Float32Array {
    const random = new SeededRandom(SEED);
    return new Float32Array(
        Array.from({ length: DUST_COUNT }, (_, index) => {
            const x = random.next();
            const spread =
                (random.next() + random.next() + random.next()) / 3 - 0.5;
            const isInBand = index < DUST_COUNT * BAND_SHARE;
            const y = isInBand
                ? (1.25 - x * 0.7 + spread * 0.7) % 1
                : random.next();
            return [x, y, random.next() ** 2.4, random.next()];
        }).flat(),
    );
}

function terrainSpots(): Float32Array {
    return new Float32Array(
        Array.from({ length: TERRAIN_COLUMNS * TERRAIN_ROWS }, (_, index) => [
            (index % TERRAIN_COLUMNS) / (TERRAIN_COLUMNS - 1),
            Math.floor(index / TERRAIN_COLUMNS) / (TERRAIN_ROWS - 1),
        ]).flat(),
    );
}
