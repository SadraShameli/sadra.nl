import {
    CanvasTexture,
    Mesh,
    MeshPhysicalMaterial,
    PlaneGeometry,
    SRGBColorSpace,
} from 'three';

import {
    context2d,
    createCanvas,
    type StageContext,
    type StageTexture,
} from '~/lib/site/stage/StageCanvas';

const PIXELS_PER_UNIT = 1200;

export const GOLD = '#c39a5c';
export const SILKSCREEN_WHITE = '#e4d6bd';

export interface SilkscreenArea {
    readonly context: StageContext;
    readonly height: number;
    readonly width: number;
}

export interface SilkscreenFace {
    readonly height: number;
    readonly paint: (area: SilkscreenArea) => void;
    readonly position: readonly [number, number, number];
    readonly width: number;
}

interface SilkscreenText {
    readonly align: CanvasTextAlign;
    readonly size: number;
    readonly x: number;
    readonly y: number;
}

export class Silkscreen {
    private readonly textures: StageTexture[] = [];

    constructor(private readonly font: string) {}

    dispose(): void {
        for (const texture of this.textures) texture.dispose();
    }

    face({ height, paint, position, width }: SilkscreenFace): Mesh {
        const canvas = createCanvas(
            Math.round(width * PIXELS_PER_UNIT),
            Math.round(height * PIXELS_PER_UNIT),
        );
        const context = context2d(canvas);
        context.scale(PIXELS_PER_UNIT, PIXELS_PER_UNIT);
        context.translate(width / 2, height / 2);
        context.textBaseline = 'middle';
        paint({ context, height, width });
        const texture = new CanvasTexture(canvas);
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 8;
        this.textures.push(texture);
        const mesh = new Mesh(
            new PlaneGeometry(width, height),
            new MeshPhysicalMaterial({
                map: texture,
                polygonOffset: true,
                polygonOffsetFactor: -1,
                roughness: 0.4,
                transparent: true,
            }),
        );
        mesh.position.set(...position);
        mesh.receiveShadow = true;
        return mesh;
    }

    write(
        context: StageContext,
        text: string,
        { align, size, x, y }: SilkscreenText,
    ): void {
        context.save();
        context.translate(x, y);
        context.rotate(Math.PI / 2);
        context.scale(size / 100, size / 100);
        context.font = `600 100px ${this.font}`;
        context.textAlign = align;
        context.fillText(text, 0, 0);
        context.restore();
    }
}
