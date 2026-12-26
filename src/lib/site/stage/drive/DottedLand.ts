import {
    BufferGeometry,
    Float32BufferAttribute,
    Points,
    PointsMaterial,
} from 'three';

import { type OutlinePoint } from '~/lib/site/stage/GearTrain';

const STEP = 0.038;
const DOT = 0.135;

class DotMaterial extends PointsMaterial {
    readonly time = { value: 0 };

    constructor() {
        super({ depthWrite: false, size: DOT, transparent: true });
    }

    override customProgramCacheKey(): string {
        return DotMaterial.name;
    }

    override onBeforeCompile(shader: {
        fragmentShader: string;
        uniforms: Record<string, { value: unknown }>;
        vertexShader: string;
    }): void {
        shader.uniforms.time = this.time;
        shader.vertexShader = shader.vertexShader
            .replace(
                '#include <common>',
                () => `#include <common>
                uniform float time;
                varying float vLight;
                float wave(vec2 p) {
                    float ripple = sin(length(p - vec2(-0.3, 2.1)) * 4.4 - time * 1.25);
                    return sin(p.x * 3.1 + time * 0.9) * 0.045
                        + sin(p.y * 4.3 - time * 0.7 + p.x * 1.9) * 0.034
                        + pow(max(0.0, ripple), 14.0) * 0.11;
                }`,
            )
            .replace(
                '#include <begin_vertex>',
                () => `#include <begin_vertex>
                float height = wave(position.xy);
                transformed.z += height;
                vLight = clamp(0.62 + height * 4.5, 0.4, 1.0);`,
            )
            .replace(
                'gl_PointSize = size;',
                () => 'gl_PointSize = size * (0.75 + vLight * 0.5);',
            );
        shader.fragmentShader = shader.fragmentShader
            .replace(
                '#include <common>',
                () => `#include <common>
                varying float vLight;`,
            )
            .replace(
                '#include <opaque_fragment>',
                () => `diffuseColor.a *= vLight
                    * smoothstep(0.5, 0.28, length(gl_PointCoord - 0.5));
                #include <opaque_fragment>`,
            );
    }
}

export class DottedLand {
    private readonly material = new DotMaterial();
    readonly dots: Points;

    constructor(border: readonly OutlinePoint[]) {
        const geometry = new BufferGeometry();
        geometry.setAttribute(
            'position',
            new Float32BufferAttribute(dotsWithin(border), 3),
        );
        this.dots = new Points(geometry, this.material);
    }

    flow(elapsedSeconds: number): void {
        this.material.time.value = elapsedSeconds;
    }

    paint(color: string): void {
        this.material.color.set(color);
    }
}

function dotsWithin(border: readonly OutlinePoint[]): number[] {
    const across = border.map(([x]) => x);
    const up = border.map(([, y]) => y);
    const right = Math.max(...across);
    const top = Math.max(...up);
    const positions: number[] = [];
    for (let y = Math.min(...up); y <= top; y += STEP)
        for (let x = Math.min(...across); x <= right; x += STEP)
            if (isWithin(border, x, y)) positions.push(x, y, 0);
    return positions;
}

function isWithin(
    border: readonly OutlinePoint[],
    x: number,
    y: number,
): boolean {
    let isInside = false;
    let [beforeX, beforeY] = border.at(-1) ?? [0, 0];
    for (const [cornerX, cornerY] of border) {
        if (
            cornerY > y !== beforeY > y &&
            x <
                ((beforeX - cornerX) * (y - cornerY)) / (beforeY - cornerY) +
                    cornerX
        )
            isInside = !isInside;
        beforeX = cornerX;
        beforeY = cornerY;
    }
    return isInside;
}
