import {
    CanvasTexture,
    Color,
    MeshBasicMaterial,
    MeshPhysicalMaterial,
    RepeatWrapping,
    SRGBColorSpace,
} from 'three';

import { SeededRandom } from '~/lib/site/DecorativeSeries';
import { context2d } from '~/lib/site/stage/StageCanvas';
import { metal } from '~/lib/site/stage/StageMaterials';
import { type StagePalette } from '~/lib/site/stage/StagePalette';

const GRAIN_WIDTH = 1024;
const GRAIN_HEIGHT = 256;
const GROOVE_STEPS = 512;
const QUIET_BANDS = [0.04, 0.3, 0.56, 0.79, 0.97] as const;
const QUIET_BAND_WIDTH = 0.006;

export class TurntableMaterials {
    private readonly grain = createGrain();
    private readonly grooves = createGrooves();
    readonly brass = metal('#c9a873', 1, 0.24);
    readonly dark = metal('#141210', 0.5, 0.42);
    readonly hidden = new MeshBasicMaterial({
        colorWrite: false,
        depthWrite: false,
    });
    readonly mat = metal('#1b1816', 0, 0.95);
    readonly playLamp = new MeshBasicMaterial();
    readonly repeatLamp = new MeshBasicMaterial();
    readonly steel = metal('#c9c1b4', 1, 0.2);
    readonly vinyl = new MeshPhysicalMaterial({
        anisotropy: 0.92,
        clearcoat: 0.35,
        clearcoatRoughness: 0.3,
        color: '#0b0a0a',
        metalness: 0.35,
        roughness: 0.42,
        roughnessMap: this.grooves,
    });
    readonly wood = new MeshPhysicalMaterial({
        clearcoat: 0.55,
        clearcoatRoughness: 0.28,
        map: this.grain,
        metalness: 0,
        roughness: 0.5,
    });

    apply(palette: StagePalette): void {
        this.brass.color.set('#c9a873').lerp(palette.camel, 0.25);
    }

    dispose(): void {
        this.grain.dispose();
        this.grooves.dispose();
    }

    light(lamp: MeshBasicMaterial, share: number): void {
        lamp.color
            .set('#2a221a')
            .lerp(new Color('#ffd79a').multiplyScalar(1.6), share);
    }
}

function createGrain(): CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = GRAIN_WIDTH;
    canvas.height = GRAIN_HEIGHT;
    const context = context2d(canvas);
    const random = new SeededRandom(29);
    context.fillStyle = '#3a2619';
    context.fillRect(0, 0, GRAIN_WIDTH, GRAIN_HEIGHT);
    for (let line = 0; line < 190; line++) {
        const y = random.next() * GRAIN_HEIGHT;
        const sway = (random.next() - 0.5) * 16;
        context.strokeStyle =
            random.next() > 0.45
                ? `rgb(18 10 6 / ${(0.12 + random.next() * 0.3).toFixed(2)})`
                : `rgb(124 84 54 / ${(0.06 + random.next() * 0.16).toFixed(2)})`;
        context.lineWidth = 0.6 + random.next() * 2.2;
        const fibre = new Path2D();
        fibre.moveTo(0, y);
        fibre.bezierCurveTo(
            GRAIN_WIDTH * 0.3,
            y + sway,
            GRAIN_WIDTH * 0.7,
            y - sway,
            GRAIN_WIDTH,
            y,
        );
        context.stroke(fibre);
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(0.19, 0.26);
    texture.anisotropy = 8;
    return texture;
}

function createGrooves(): CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = GROOVE_STEPS;
    const context = context2d(canvas);
    const random = new SeededRandom(7);
    for (let step = 0; step < GROOVE_STEPS; step++) {
        const share = step / GROOVE_STEPS;
        const isQuiet = QUIET_BANDS.some(
            (band) => Math.abs(band - share) < QUIET_BAND_WIDTH,
        );
        const shade = isQuiet ? 96 : Math.round(196 + random.next() * 59);
        context.fillStyle = `rgb(${String(shade)} ${String(shade)} ${String(shade)})`;
        context.fillRect(0, step, 1, 1);
    }
    const texture = new CanvasTexture(canvas);
    texture.anisotropy = 16;
    return texture;
}
