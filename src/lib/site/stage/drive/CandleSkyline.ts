import {
    AdditiveBlending,
    CanvasTexture,
    CylinderGeometry,
    type Group,
    type InstancedMesh,
    MeshBasicMaterial,
    MeshPhysicalMaterial,
    PlaneGeometry,
    SRGBColorSpace,
} from 'three';

import { clampUnit, easeOutExpo } from '~/lib/site/stage/MotionTrack';
import { MovingPart } from '~/lib/site/stage/MovingPart';
import { context2d, squareCanvas } from '~/lib/site/stage/StageCanvas';
import { type StagePalette } from '~/lib/site/stage/StagePalette';
import { ColorMode } from '~/lib/theme';

import { block, copies, solid } from './solids';

const FIRST_PRICE = 1.75;
const PITCH = 0.78;
const BODY = 0.52;
const CORNER = 0.045;
const WICK = 0.021;
const ARC = 0.8;
const STAGGER = 0.045;
const GLOW_SIZE = 3.4;
const MAP_SIZE = 128;

type GradientStop = readonly [number, string];

interface PriceBar {
    readonly close: number;
    readonly high: number;
    readonly low: number;
}

const BARS: readonly PriceBar[] = [
    { close: 2.25, high: 2.5, low: 1.6 },
    { close: 1.3, high: 2.4, low: 1.1 },
    { close: 0.8, high: 1.55, low: 0.35 },
    { close: 1.35, high: 1.5, low: 0.45 },
    { close: 1.12, high: 1.75, low: 0.8 },
    { close: 2.05, high: 2.2, low: 0.95 },
    { close: 1.75, high: 2.45, low: 1.55 },
    { close: 3.15, high: 3.3, low: 1.6 },
    { close: 2.75, high: 3.5, low: 2.5 },
    { close: 3.4, high: 3.55, low: 2.45 },
    { close: 4.6, high: 4.95, low: 3.2 },
];

const RISING_GLOW: readonly GradientStop[] = [
    [0, '#0c0c0c'],
    [0.5, '#424242'],
    [1, '#c0c0c0'],
];
const FALLING_GLOW: readonly GradientStop[] = [
    [0, '#000000'],
    [0.6, '#111111'],
    [1, '#414141'],
];

export class CandleSkyline {
    private readonly candles: readonly Group[];
    private readonly falling = lacquer('#151515', 0.35, FALLING_GLOW);
    private readonly live = new MovingPart();
    private readonly pools: InstancedMesh;
    private readonly poolLight = createPoolMaterial();
    private readonly rising = lacquer('#b1b1b1', 1, RISING_GLOW);
    readonly group = new MovingPart();

    constructor() {
        this.candles = BARS.map((bar, index) => this.createCandle(bar, index));
        this.pools = copies(
            new PlaneGeometry(GLOW_SIZE, GLOW_SIZE).rotateX(-Math.PI / 2),
            this.poolLight,
            this.candles.map(
                ({ position }) => [position.x, 0.008, position.z] as const,
            ),
        );
        this.pools.castShadow = false;
        this.pools.receiveShadow = false;
        this.group.add(...this.candles, this.pools);
    }

    private createCandle({ close, high, low }: PriceBar, index: number): Group {
        const last = BARS.length - 1;
        const open = BARS[index - 1]?.close ?? FIRST_PRICE;
        const material = close > open ? this.rising : this.falling;
        const body = block(
            [BODY, Math.abs(close - open), BODY],
            [0, (close - open) / 2, 0],
            material,
            CORNER,
        );
        const wick = solid(
            new CylinderGeometry(WICK, WICK, high - low, 20),
            material,
        );
        wick.position.y = (high + low) / 2 - open;
        const candle = new MovingPart();
        const across = (index / last) * 2 - 1;
        candle.position.set(
            (across * last * PITCH) / 2,
            open,
            across * across * ARC,
        );
        candle.rotation.y = -across * 0.3;
        if (index === last) this.live.add(body);
        candle.add(index === last ? this.live : body, wick);
        return candle;
    }

    applyPalette(palette: StagePalette): void {
        const isNight = palette.mode === ColorMode.Dark;
        this.rising.emissiveIntensity = isNight ? 0.6 : 0.06;
        this.falling.emissiveIntensity = isNight ? 0.45 : 0;
        this.rising.color.set(isNight ? '#b1b1b1' : '#939393');
        this.pools.visible = isNight;
        for (const candle of this.candles)
            candle.traverse((part) => {
                part.castShadow = !isNight;
            });
    }

    dispose(): void {
        this.rising.emissiveMap?.dispose();
        this.falling.emissiveMap?.dispose();
        this.poolLight.map?.dispose();
    }

    rise(share: number, elapsedSeconds: number): void {
        for (const [index, candle] of this.candles.entries()) {
            const own = easeOutExpo(clampUnit((share - index * STAGGER) * 2.4));
            const girth = 0.4 + own * 0.6;
            candle.visible = own > 0;
            candle.scale.set(girth, Math.max(0.001, own), girth);
        }
        const tick =
            Math.sin(elapsedSeconds * 1.7) * 0.6 +
            Math.sin(elapsedSeconds * 4.3) * 0.4;
        this.live.scale.y = 1 + tick * 0.08;
    }
}

function createPoolMaterial(): MeshBasicMaterial {
    const canvas = squareCanvas(MAP_SIZE);
    const context = context2d(canvas);
    const half = MAP_SIZE / 2;
    const glow = context.createRadialGradient(half, half, 0, half, half, half);
    glow.addColorStop(0, 'rgb(189 189 189 / 0.16)');
    glow.addColorStop(0.45, 'rgb(176 176 176 / 0.05)');
    glow.addColorStop(1, 'rgb(170 170 170 / 0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, MAP_SIZE, MAP_SIZE);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return new MeshBasicMaterial({
        blending: AdditiveBlending,
        depthWrite: false,
        map,
        transparent: true,
    });
}

function lacquer(
    color: string,
    metalness: number,
    stops: readonly GradientStop[],
): MeshPhysicalMaterial {
    const canvas = squareCanvas(MAP_SIZE);
    const context = context2d(canvas);
    const light = context.createLinearGradient(0, 0, 0, MAP_SIZE);
    for (const [at, tone] of stops) light.addColorStop(at, tone);
    context.fillStyle = light;
    context.fillRect(0, 0, MAP_SIZE, MAP_SIZE);
    const emissiveMap = new CanvasTexture(canvas);
    emissiveMap.colorSpace = SRGBColorSpace;
    return new MeshPhysicalMaterial({
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        color,
        emissive: '#ffffff',
        emissiveMap,
        metalness,
        roughness: 0.28,
    });
}
