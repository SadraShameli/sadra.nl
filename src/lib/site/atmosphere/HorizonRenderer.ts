import { SeededRandom } from '~/lib/site/DecorativeSeries';

import { HORIZON_VERTEX_SHADER } from './AtmosphereShaders';
import { clearCanvas, pixelRatio, PointCloud } from './PointCloud';

const SEED = 77;
const DOT_COUNT = 9000;
const UNIFORMS = [
    'uTime',
    'uView',
    'uRadius',
    'uPixels',
    'uInk',
    'uStrength',
] as const;

export const HORIZON_RADIUS_SHARE = 0.9;

export interface HorizonFrame {
    readonly ink: number;
    readonly seconds: number;
    readonly strength: number;
}

export class HorizonRenderer {
    private readonly dots: PointCloud<(typeof UNIFORMS)[number]>;

    constructor(
        private readonly canvas: HTMLCanvasElement,
        private readonly gl: WebGL2RenderingContext,
    ) {
        this.dots = new PointCloud(gl, {
            attribute: 'aSeed',
            points: dotSeeds(),
            size: 3,
            uniforms: UNIFORMS,
            vertexShader: HORIZON_VERTEX_SHADER,
        });
    }

    dispose(): void {
        this.dots.dispose();
    }

    draw({ ink, seconds, strength }: HorizonFrame): void {
        const { canvas, gl } = this;
        clearCanvas(canvas, gl);
        const { clientHeight, clientWidth } = canvas;
        this.dots.draw({
            uInk: ink,
            uPixels: pixelRatio(),
            uRadius: clientWidth * HORIZON_RADIUS_SHARE,
            uStrength: strength,
            uTime: seconds,
            uView: [clientWidth, clientHeight],
        });
    }
}

function dotSeeds(): Float32Array {
    const random = new SeededRandom(SEED);
    return new Float32Array(
        Array.from({ length: DOT_COUNT }, () => [
            random.next(),
            random.next() ** 2.6,
            random.next(),
        ]).flat(),
    );
}
