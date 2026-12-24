import { SeededRandom } from '~/lib/site/DecorativeSeries';

import {
    DUST_VERTEX_SHADER,
    POINT_FRAGMENT_SHADER,
    TERRAIN_VERTEX_SHADER,
} from './AtmosphereShaders';

const SEED = 24;
const DUST_COUNT = 3200;
const BAND_SHARE = 0.45;
const TERRAIN_COLUMNS = 190;
const TERRAIN_ROWS = 80;
const MAX_PIXEL_RATIO = 2;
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

interface PointCloud {
    readonly buffer: WebGLBuffer;
    readonly count: number;
    readonly program: WebGLProgram;
    readonly shape: WebGLVertexArrayObject;
    readonly uniforms: ReadonlyMap<UniformName, null | WebGLUniformLocation>;
}

type UniformName = (typeof UNIFORMS)[number];

export class AtmosphereRenderer {
    private readonly dust: PointCloud;
    private readonly terrain: PointCloud;

    constructor(
        private readonly canvas: HTMLCanvasElement,
        private readonly gl: WebGL2RenderingContext,
    ) {
        this.dust = this.cloud(DUST_VERTEX_SHADER, 'aSeed', 4, dustSeeds());
        this.terrain = this.cloud(
            TERRAIN_VERTEX_SHADER,
            'aSpot',
            2,
            terrainSpots(),
        );
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    private cloud(
        vertexShader: string,
        attribute: string,
        size: number,
        points: Float32Array,
    ): PointCloud {
        const { gl } = this;
        const program = gl.createProgram();
        for (const [type, source] of [
            [gl.VERTEX_SHADER, vertexShader],
            [gl.FRAGMENT_SHADER, POINT_FRAGMENT_SHADER],
        ] as const) {
            const shader = gl.createShader(type);
            if (shader === null)
                throw new AtmosphereUnavailableError('no shader');
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
            gl.deleteShader(shader);
        }
        gl.linkProgram(program);
        if (gl.getProgramParameter(program, gl.LINK_STATUS) !== true)
            throw new AtmosphereUnavailableError(
                gl.getProgramInfoLog(program) ?? 'no program',
            );
        const buffer = gl.createBuffer();
        const shape = gl.createVertexArray();
        gl.bindVertexArray(shape);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
        const location = gl.getAttribLocation(program, attribute);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
        return {
            buffer,
            count: points.length / size,
            program,
            shape,
            uniforms: new Map(
                UNIFORMS.map((name) => [
                    name,
                    gl.getUniformLocation(program, name),
                ]),
            ),
        };
    }

    private drawCloud(
        { count, program, shape, uniforms }: PointCloud,
        frame: AtmosphereFrame,
    ): void {
        const { canvas, gl } = this;
        const place = (name: UniformName) => uniforms.get(name) ?? null;
        gl.useProgram(program);
        gl.bindVertexArray(shape);
        gl.uniform1f(place('uTime'), frame.seconds);
        gl.uniform1f(place('uScroll'), frame.scroll);
        gl.uniform1f(place('uAspect'), canvas.width / canvas.height);
        gl.uniform1f(place('uPixels'), pixelRatio());
        gl.uniform1f(place('uTerrain'), frame.terrain);
        gl.uniform2f(place('uPointer'), ...frame.pointer);
        gl.uniform3f(place('uInk'), frame.ink, frame.ink, frame.ink);
        gl.uniform1f(place('uStrength'), frame.strength);
        gl.drawArrays(gl.POINTS, 0, count);
    }

    private fit(): void {
        const width = Math.round(this.canvas.clientWidth * pixelRatio());
        const height = Math.round(this.canvas.clientHeight * pixelRatio());
        if (this.canvas.width === width && this.canvas.height === height)
            return;
        this.canvas.width = width;
        this.canvas.height = height;
        this.gl.viewport(0, 0, width, height);
    }

    dispose(): void {
        for (const { buffer, program, shape } of [this.dust, this.terrain]) {
            this.gl.deleteVertexArray(shape);
            this.gl.deleteBuffer(buffer);
            this.gl.deleteProgram(program);
        }
    }

    draw(frame: AtmosphereFrame): void {
        const { gl } = this;
        this.fit();
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        const { height, width } = this.canvas;
        const floorPixels = Math.max(0, frame.floor * pixelRatio());
        const floor = Math.round(Math.min(height, floorPixels));
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, height - floor, width, floor);
        this.drawCloud(this.dust, frame);
        gl.disable(gl.SCISSOR_TEST);
        if (frame.terrain > 0) this.drawCloud(this.terrain, frame);
    }
}

export class AtmosphereUnavailableError extends Error {
    constructor(reason: string) {
        super(`The atmosphere cannot be drawn: ${reason}`);
        this.name = 'AtmosphereUnavailableError';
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

function pixelRatio(): number {
    return Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
}

function terrainSpots(): Float32Array {
    return new Float32Array(
        Array.from({ length: TERRAIN_COLUMNS * TERRAIN_ROWS }, (_, index) => [
            (index % TERRAIN_COLUMNS) / (TERRAIN_COLUMNS - 1),
            Math.floor(index / TERRAIN_COLUMNS) / (TERRAIN_ROWS - 1),
        ]).flat(),
    );
}
