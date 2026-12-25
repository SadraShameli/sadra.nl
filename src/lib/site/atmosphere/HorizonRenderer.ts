import { CITY_LIGHT_VERTEX_SHADER } from './AtmosphereShaders';
import { cityGlow, cityLights } from './cityLights';
import { clearCanvas, pixelRatio, PointCloud } from './PointCloud';

const GLOW_CORE = 0;
const LIGHT_CORE = 0.22;
const UNIFORMS = [
    'uTime',
    'uView',
    'uRadius',
    'uPixels',
    'uCore',
    'uInk',
    'uStrength',
] as const;

export const HORIZON_RADIUS_SHARE = 0.75;

export interface HorizonFrame {
    readonly ink: number;
    readonly seconds: number;
    readonly strength: number;
}

export class HorizonRenderer {
    private readonly glow: PointCloud<(typeof UNIFORMS)[number]>;
    private readonly lights: PointCloud<(typeof UNIFORMS)[number]>;

    constructor(
        private readonly canvas: HTMLCanvasElement,
        private readonly gl: WebGL2RenderingContext,
    ) {
        this.glow = this.cloud(cityGlow());
        this.lights = this.cloud(cityLights());
    }

    private cloud(points: Float32Array): PointCloud<(typeof UNIFORMS)[number]> {
        return new PointCloud(this.gl, {
            attribute: 'aLight',
            points,
            size: 4,
            uniforms: UNIFORMS,
            vertexShader: CITY_LIGHT_VERTEX_SHADER,
        });
    }

    dispose(): void {
        this.glow.dispose();
        this.lights.dispose();
    }

    draw({ ink, seconds, strength }: HorizonFrame): void {
        const { canvas, gl } = this;
        clearCanvas(canvas, gl);
        const { clientHeight, clientWidth } = canvas;
        const uniforms = {
            uInk: ink,
            uPixels: pixelRatio(),
            uRadius: clientWidth * HORIZON_RADIUS_SHARE,
            uStrength: strength,
            uTime: seconds,
            uView: [clientWidth, clientHeight],
        } as const;
        this.glow.draw({ ...uniforms, uCore: GLOW_CORE });
        this.lights.draw({ ...uniforms, uCore: LIGHT_CORE });
    }
}
