import {
    CanvasTexture,
    Mesh,
    MeshBasicMaterial,
    PlaneGeometry,
    SRGBColorSpace,
} from 'three';

import { context2d } from '~/lib/site/stage/StageCanvas';
import { type StagePalette } from '~/lib/site/stage/StagePalette';

const WIDTH = 2048;
const HEIGHT = 420;
const WORD_GAP = 74;
const FORESHORTENING = 1.55;

export interface TitleText {
    readonly before: string;
    readonly emphasis: string;
}

export class PaintedTitle {
    private readonly canvas = document.createElement('canvas');
    private readonly map = new CanvasTexture(this.canvas);
    private readonly paint = new MeshBasicMaterial({
        depthWrite: false,
        map: this.map,
        transparent: true,
    });
    readonly mesh: Mesh;

    constructor(
        private readonly text: TitleText,
        private readonly font: string,
        width: number,
    ) {
        this.canvas.width = WIDTH;
        this.canvas.height = HEIGHT;
        this.map.colorSpace = SRGBColorSpace;
        this.map.anisotropy = 16;
        this.mesh = new Mesh(
            new PlaneGeometry(
                width,
                ((width * HEIGHT) / WIDTH) * FORESHORTENING,
            ),
            this.paint,
        );
        this.mesh.rotation.x = -Math.PI / 2;
    }

    applyPalette({ camel, ink }: StagePalette): void {
        const { before, emphasis } = this.text;
        const context = context2d(this.canvas);
        const upright = `500 300px ${this.font}`;
        const slanted = `italic 500 300px ${this.font}`;
        context.clearRect(0, 0, WIDTH, HEIGHT);
        context.textBaseline = 'middle';
        context.font = upright;
        const first = context.measureText(before).width;
        context.font = slanted;
        const total = first + WORD_GAP + context.measureText(emphasis).width;
        const start = (WIDTH - total) / 2;
        context.fillStyle = `#${camel.getHexString()}`;
        context.fillText(emphasis, start + first + WORD_GAP, HEIGHT / 2);
        context.font = upright;
        context.fillStyle = `#${ink.getHexString()}`;
        context.fillText(before, start, HEIGHT / 2);
        this.map.needsUpdate = true;
    }

    fade(share: number): void {
        this.paint.opacity = share;
        this.mesh.visible = share > 0;
    }

    dispose(): void {
        this.map.dispose();
    }
}
