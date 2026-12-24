import { POINT_FRAGMENT_SHADER } from './AtmosphereShaders';

const MAX_PIXEL_RATIO = 2;

interface PointCloudOptions<Uniform extends string> {
    readonly attribute: string;
    readonly points: Float32Array;
    readonly size: number;
    readonly uniforms: readonly Uniform[];
    readonly vertexShader: string;
}

type UniformValue = number | readonly [number, number];

export class PointCloud<Uniform extends string> {
    private readonly buffer: WebGLBuffer;
    private readonly count: number;
    private readonly program: WebGLProgram;
    private readonly shape: WebGLVertexArrayObject;
    private readonly uniforms: ReadonlyMap<string, null | WebGLUniformLocation>;

    constructor(
        private readonly gl: WebGL2RenderingContext,
        options: PointCloudOptions<Uniform>,
    ) {
        const { attribute, points, size, uniforms, vertexShader } = options;
        this.program = linkedProgram(gl, vertexShader);
        this.buffer = gl.createBuffer();
        this.shape = gl.createVertexArray();
        this.count = points.length / size;
        this.uniforms = new Map(
            uniforms.map((name) => [
                name,
                gl.getUniformLocation(this.program, name),
            ]),
        );
        gl.bindVertexArray(this.shape);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
        const location = gl.getAttribLocation(this.program, attribute);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    dispose(): void {
        this.gl.deleteVertexArray(this.shape);
        this.gl.deleteBuffer(this.buffer);
        this.gl.deleteProgram(this.program);
    }

    draw(values: Readonly<Record<Uniform, UniformValue>>): void {
        const { gl } = this;
        gl.useProgram(this.program);
        gl.bindVertexArray(this.shape);
        for (const [name, value] of Object.entries<UniformValue>(values)) {
            const location = this.uniforms.get(name) ?? null;
            if (typeof value === 'number') gl.uniform1f(location, value);
            else gl.uniform2f(location, ...value);
        }
        gl.drawArrays(gl.POINTS, 0, this.count);
    }
}

export class PointCloudUnavailableError extends Error {
    constructor(reason: string) {
        super(`The points cannot be drawn: ${reason}`);
        this.name = 'PointCloudUnavailableError';
    }
}

export function clearCanvas(
    canvas: HTMLCanvasElement,
    gl: WebGL2RenderingContext,
): void {
    const width = Math.round(canvas.clientWidth * pixelRatio());
    const height = Math.round(canvas.clientHeight * pixelRatio());
    if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
    }
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
}

export function pixelRatio(): number {
    return Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
}

function linkedProgram(
    gl: WebGL2RenderingContext,
    vertexShader: string,
): WebGLProgram {
    const program = gl.createProgram();
    for (const [type, source] of [
        [gl.VERTEX_SHADER, vertexShader],
        [gl.FRAGMENT_SHADER, POINT_FRAGMENT_SHADER],
    ] as const) {
        const shader = gl.createShader(type);
        if (shader === null) throw new PointCloudUnavailableError('no shader');
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (gl.getProgramParameter(program, gl.LINK_STATUS) !== true)
        throw new PointCloudUnavailableError(
            gl.getProgramInfoLog(program) ?? 'no program',
        );
    return program;
}
