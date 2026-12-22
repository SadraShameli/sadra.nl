import { MeshPhysicalMaterial } from 'three';

export const FINISH_ATTRIBUTE = 'finish';

export class BakedFinishes extends MeshPhysicalMaterial {
    constructor() {
        super({ metalness: 1, roughness: 1, vertexColors: true });
    }

    override customProgramCacheKey(): string {
        return BakedFinishes.name;
    }

    override onBeforeCompile(shader: {
        fragmentShader: string;
        vertexShader: string;
    }): void {
        shader.vertexShader = shader.vertexShader
            .replace(
                '#include <common>',
                () => `#include <common>
                attribute vec2 ${FINISH_ATTRIBUTE};
                varying vec2 vFinish;`,
            )
            .replace(
                '#include <begin_vertex>',
                () => `#include <begin_vertex>
                vFinish = ${FINISH_ATTRIBUTE};`,
            );
        shader.fragmentShader = shader.fragmentShader
            .replace(
                '#include <common>',
                () => `#include <common>
                varying vec2 vFinish;`,
            )
            .replace(
                '#include <metalnessmap_fragment>',
                () => `#include <metalnessmap_fragment>
                metalnessFactor *= vFinish.x;
                roughnessFactor *= vFinish.y;`,
            );
    }
}

export class PlainFinish extends MeshPhysicalMaterial {
    constructor(color: string, metalness: number, roughness: number) {
        super({ color, metalness, roughness });
    }
}
