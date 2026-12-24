import {
    AddEquation,
    CanvasTexture,
    Color,
    CustomBlending,
    MeshPhysicalMaterial,
    OneFactor,
    RepeatWrapping,
    type Texture,
    ZeroFactor,
} from 'three';

import { SeededRandom } from '~/lib/site/DecorativeSeries';
import { mix } from '~/lib/site/stage/MotionTrack';
import {
    context2d,
    squareCanvas,
    type StageCanvas,
    type StageTexture,
} from '~/lib/site/stage/StageCanvas';
import { type StagePalette } from '~/lib/site/stage/StagePalette';
import { ColorMode } from '~/lib/theme';

const TEXTURE_SIZE = 512;

const LIFTED_SHINE = 0.18;

export class WatchMaterials {
    private crystalShine = 1;
    private readonly textures: readonly Texture[];
    readonly bridge: MeshPhysicalMaterial;
    readonly brushed: MeshPhysicalMaterial;
    readonly crystal: MeshPhysicalMaterial;
    readonly dark: MeshPhysicalMaterial;
    readonly dial: MeshPhysicalMaterial;
    readonly gilt: MeshPhysicalMaterial;
    readonly hand: MeshPhysicalMaterial;
    readonly jewel: MeshPhysicalMaterial;
    readonly plate: MeshPhysicalMaterial;
    readonly polished: MeshPhysicalMaterial;

    constructor() {
        const stripes = createStripes();
        const perlage = createPerlage();
        this.textures = [stripes, perlage];
        this.polished = metal(0.13);
        this.brushed = metal(0.34, 0.85);
        this.gilt = metal(0.24);
        this.hand = metal(0.28);
        this.hand.metalness = 0.55;
        this.hand.clearcoat = 0.6;
        this.dark = metal(0.4);
        this.bridge = metal(0.26);
        this.bridge.bumpMap = stripes;
        this.bridge.bumpScale = 0.7;
        this.bridge.roughnessMap = stripes;
        this.plate = metal(0.3);
        this.plate.bumpMap = perlage;
        this.plate.bumpScale = 0.35;
        this.dial = new MeshPhysicalMaterial({
            anisotropy: 0.9,
            clearcoat: 0.7,
            clearcoatRoughness: 0.12,
            metalness: 0.75,
            roughness: 0.42,
        });
        this.jewel = new MeshPhysicalMaterial({
            clearcoat: 1,
            clearcoatRoughness: 0.03,
            metalness: 0.1,
            roughness: 0.12,
        });
        this.crystal = new MeshPhysicalMaterial({
            blendDst: OneFactor,
            blendDstAlpha: OneFactor,
            blendEquation: AddEquation,
            blending: CustomBlending,
            blendSrc: OneFactor,
            blendSrcAlpha: ZeroFactor,
            color: 0x00_00_00,
            depthWrite: false,
            metalness: 0,
            roughness: 0.02,
            transparent: true,
        });
    }

    apply(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.polished.color.copy(
            isNight
                ? palette.metalEdge.clone().lerp(palette.camel, 0.35)
                : new Color('#777777'),
        );
        this.brushed.color.copy(
            isNight
                ? palette.metalHigh.clone().lerp(palette.camel, 0.3)
                : new Color('#6b6b6b'),
        );
        this.gilt.color.copy(
            isNight
                ? new Color('#afafaf').lerp(palette.camel, 0.45)
                : new Color('#606060'),
        );
        this.hand.color.copy(isNight ? palette.ink : palette.camel);
        this.dark.color
            .copy(isNight ? palette.metalHigh : palette.inkMuted)
            .multiplyScalar(0.6);
        this.bridge.color.copy(
            isNight
                ? palette.metalHigh.clone().lerp(palette.metalEdge, 0.4)
                : new Color('#cecece'),
        );
        this.plate.color.copy(this.bridge.color).multiplyScalar(0.8);
        this.dial.color.copy(new Color(isNight ? '#1d1d1d' : '#e2e2e2'));
        this.dial.metalness = isNight ? 0.8 : 0.2;
        this.jewel.color.copy(new Color('#555555')).lerp(palette.camel, 0.12);
        this.crystalShine = isNight ? 0.6 : 0.3;
    }

    dispose(): void {
        for (const texture of this.textures) texture.dispose();
    }

    liftCrystal(spread: number): void {
        this.crystal.specularIntensity =
            this.crystalShine * mix(1, LIFTED_SHINE, Math.min(1, spread * 4));
    }
}

function createPerlage(): StageTexture {
    const canvas = squareCanvas(TEXTURE_SIZE);
    const context = context2d(canvas);
    const random = new SeededRandom(23);
    context.fillStyle = '#808080';
    context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
    const cell = TEXTURE_SIZE / 8;
    for (let row = -1; row < 10; row++) {
        for (let column = -1; column < 10; column++) {
            const x = column * cell + (row % 2 === 0 ? 0 : cell / 2);
            const y = row * cell * 0.86;
            for (let ring = 0; ring < 14; ring++) {
                const shade = 90 + Math.round(random.next() * 110);
                context.strokeStyle = `rgb(${String(shade)} ${String(shade)} ${String(shade)})`;
                context.lineWidth = 1.6;
                context.beginPath();
                context.arc(
                    x,
                    y,
                    (cell * 0.62 * (ring + 1)) / 14,
                    0,
                    Math.PI * 2,
                );
                context.stroke();
            }
        }
    }
    return repeating(canvas, 2.4);
}

function createStripes(): StageTexture {
    const canvas = squareCanvas(TEXTURE_SIZE);
    const context = context2d(canvas);
    const random = new SeededRandom(5);
    for (let column = 0; column < TEXTURE_SIZE; column++) {
        const wave = (column % (TEXTURE_SIZE / 4)) / (TEXTURE_SIZE / 4);
        const shade = Math.round(110 + wave * 110 + (random.next() - 0.5) * 26);
        context.fillStyle = `rgb(${String(shade)} ${String(shade)} ${String(shade)})`;
        context.fillRect(column, 0, 1, TEXTURE_SIZE);
    }
    const texture = repeating(canvas, 1.9);
    texture.rotation = 0.5;
    return texture;
}

function metal(roughness: number, anisotropy = 0): MeshPhysicalMaterial {
    return new MeshPhysicalMaterial({ anisotropy, metalness: 1, roughness });
}

function repeating(canvas: StageCanvas, repeat: number): StageTexture {
    const texture = new CanvasTexture(canvas);
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(repeat, repeat);
    texture.anisotropy = 8;
    return texture;
}
