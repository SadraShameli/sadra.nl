import {
    BackSide,
    BoxGeometry,
    Color,
    Mesh,
    MeshBasicMaterial,
    NeutralToneMapping,
    type Object3D,
    PCFShadowMap,
    PerspectiveCamera,
    PMREMGenerator,
    Scene,
    WebGLRenderer,
    type WebGLRenderTarget,
} from 'three';

import { ColorMode } from '~/lib/theme';

import { FrameBudget } from './FrameBudget';
import { damp } from './MotionTrack';
import { type StagePalette } from './StagePalette';

const PROGRESS_RATE = 7;
const POINTER_RATE = 4;
const MAX_DELTA_SECONDS = 1 / 20;
const MINIMUM_RESOLUTION_SHARE = 0.55;
const STILL_FRAME_MS = 1000;
const MS_PER_SECOND = 1000;
const WIDE_STAGE_ASPECT = 0.9;
const WIDE_STAGE_WIDTH = 560;

export enum StageMotion {
    Full = 'full',
    Still = 'still',
}

export enum StageQuality {
    Compact = 'compact',
    Full = 'full',
}

export interface StageFrame {
    readonly deltaSeconds: number;
    readonly elapsedSeconds: number;
    readonly pointerX: number;
    readonly pointerY: number;
    readonly progress: number;
}

export interface StageOptions {
    readonly canvas: HTMLCanvasElement;
    readonly motion: StageMotion;
    readonly palette: StagePalette;
    readonly quality: StageQuality;
}

interface Softbox {
    readonly intensity: number;
    readonly position: readonly [number, number, number];
    readonly size: readonly [number, number, number];
}

const PIXEL_RATIO_CAP: Readonly<Record<StageQuality, number>> = {
    [StageQuality.Compact]: 1.5,
    [StageQuality.Full]: 1.75,
};

const SOFTBOXES: readonly Softbox[] = [
    { intensity: 26, position: [-3, 7, 5], size: [5, 0.2, 2.4] },
    { intensity: 16, position: [8, 1.5, 3], size: [0.2, 7, 1.1] },
    { intensity: 9, position: [-8, 0, 1], size: [0.2, 5, 0.7] },
    { intensity: 7, position: [2, -3, 8], size: [6, 0.5, 0.2] },
    { intensity: 20, position: [3, 5, -7], size: [4, 1.2, 0.2] },
    { intensity: 8, position: [-5, -2, -7], size: [0.6, 5, 0.2] },
];

const ROOM_LIGHT: Readonly<Record<ColorMode, number>> = {
    [ColorMode.Dark]: 4,
    [ColorMode.Light]: 0.75,
};

export abstract class StageScene {
    private readonly budget = new FrameBudget(MINIMUM_RESOLUTION_SHARE);
    private environment: null | WebGLRenderTarget = null;
    private frameRequest = 0;
    private framedHeight = 1;
    private height = 1;
    private lastTimestamp: null | number = null;
    private pointer = { x: 0, y: 0 };
    private pointerTarget = { x: 0, y: 0 };
    private progress = 0;
    private progressTarget = 0;
    private readonly renderer: WebGLRenderer;
    private running = false;
    private stillTimer: ReturnType<typeof setInterval> | undefined;
    private width = 1;
    private readonly tick = (timestamp: number): void => {
        if (!this.running) return;
        this.frameRequest = requestAnimationFrame(this.tick);
        const elapsed =
            this.lastTimestamp === null
                ? 0
                : (timestamp - this.lastTimestamp) / MS_PER_SECOND;
        this.lastTimestamp = timestamp;
        if (this.budget.record(elapsed)) this.applyResolution();
        this.render(Math.min(MAX_DELTA_SECONDS, elapsed));
    };
    protected readonly camera: PerspectiveCamera;
    protected elapsedSeconds = 0;
    protected readonly motion: StageMotion;
    protected readonly quality: StageQuality;
    protected readonly scene = new Scene();

    constructor(options: StageOptions, fieldOfView: number) {
        this.motion = options.motion;
        this.quality = options.quality;
        this.renderer = new WebGLRenderer({
            canvas: options.canvas,
            context: openContext(options.canvas),
        });
        this.renderer.setClearColor(0x00_00_00, 0);
        this.renderer.toneMapping = NeutralToneMapping;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = PCFShadowMap;
        this.camera = new PerspectiveCamera(fieldOfView, 1, 0.1, 60);
    }

    private applyResolution(): void {
        const ratio = Math.min(
            window.devicePixelRatio,
            PIXEL_RATIO_CAP[this.quality],
        );
        this.renderer.setPixelRatio(ratio * this.budget.resolutionShare);
        this.renderer.setSize(this.width, this.height, false);
    }

    private createEnvironment(palette: StagePalette): WebGLRenderTarget {
        const room = new Scene();
        const roomLight = ROOM_LIGHT[palette.mode];
        const warm = new Color('#fff6ea');
        const walls = new MeshBasicMaterial({
            color: palette.ground.clone().multiplyScalar(roomLight),
            side: BackSide,
        });
        room.add(new Mesh(new BoxGeometry(20, 20, 20), walls));
        for (const { intensity, position, size } of SOFTBOXES) {
            const panel = new Mesh(
                new BoxGeometry(...size),
                new MeshBasicMaterial({
                    color: warm.clone().multiplyScalar(intensity),
                }),
            );
            panel.position.set(...position);
            room.add(panel);
        }
        const generator = new PMREMGenerator(this.renderer);
        const target = generator.fromScene(room, 0.02);
        generator.dispose();
        disposeTree(room);
        return target;
    }

    private render(deltaSeconds: number): void {
        this.elapsedSeconds += deltaSeconds;
        this.progress = damp(
            this.progress,
            this.progressTarget,
            PROGRESS_RATE,
            deltaSeconds,
        );
        this.pointer = {
            x: damp(
                this.pointer.x,
                this.pointerTarget.x,
                POINTER_RATE,
                deltaSeconds,
            ),
            y: damp(
                this.pointer.y,
                this.pointerTarget.y,
                POINTER_RATE,
                deltaSeconds,
            ),
        };
        this.update({
            deltaSeconds,
            elapsedSeconds: this.elapsedSeconds,
            pointerX: this.pointer.x,
            pointerY: this.pointer.y,
            progress: this.progress,
        });
        this.renderer.render(this.scene, this.camera);
    }

    protected abstract applyPalette(palette: StagePalette): void;

    protected frameView(shiftX = 0, shiftY = 0): void {
        this.camera.setViewOffset(
            this.width,
            this.framedHeight,
            shiftX * this.width,
            shiftY * this.framedHeight,
            this.width,
            this.height,
        );
    }

    protected abstract layout(width: number, height: number): void;

    protected abstract update(frame: StageFrame): void;

    async compile(): Promise<void> {
        await this.renderer.compileAsync(this.scene, this.camera);
    }

    dispose(): void {
        this.stop();
        disposeTree(this.scene);
        this.environment?.dispose();
        this.renderer.dispose();
    }

    resize(width: number, height: number, overhang = 0): void {
        const framedHeight = height - overhang;
        if (width === 0 || framedHeight <= 0) return;
        this.width = width;
        this.framedHeight = framedHeight;
        this.height = height;
        this.applyResolution();
        this.frameView();
        this.layout(width, framedHeight);
        if (!this.running || this.motion === StageMotion.Still) this.render(0);
    }

    setPalette(palette: StagePalette): void {
        this.environment?.dispose();
        this.environment = this.createEnvironment(palette);
        this.scene.environment = this.environment.texture;
        this.applyPalette(palette);
        if (!this.running || this.motion === StageMotion.Still) this.render(0);
    }

    setPointer(x: number, y: number): void {
        this.pointerTarget = { x, y };
    }

    setProgress(progress: number): void {
        this.progressTarget = progress;
        if (this.motion === StageMotion.Full) return;
        this.progress = progress;
        if (this.running) this.render(0);
    }

    start(): void {
        if (this.running) return;
        this.running = true;
        if (this.motion === StageMotion.Still) {
            this.render(0);
            this.stillTimer = setInterval(() => this.render(0), STILL_FRAME_MS);
            return;
        }
        this.lastTimestamp = null;
        this.frameRequest = requestAnimationFrame(this.tick);
    }

    stop(): void {
        this.running = false;
        clearInterval(this.stillTimer);
        cancelAnimationFrame(this.frameRequest);
    }
}

export class StageUnsupportedError extends Error {
    constructor() {
        super('This browser cannot draw the 3D stage with WebGL 2');
        this.name = 'StageUnsupportedError';
    }
}

export function isTallStage(width: number, height: number): boolean {
    return width < WIDE_STAGE_WIDTH || width / height < WIDE_STAGE_ASPECT;
}

function disposeTree(root: Object3D): void {
    root.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        const mesh = object as Mesh;
        mesh.geometry.dispose();
        const materials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
        for (const material of materials) material.dispose();
    });
}

function openContext(canvas: HTMLCanvasElement): WebGL2RenderingContext {
    const context = canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        depth: true,
        failIfMajorPerformanceCaveat: true,
        powerPreference: 'high-performance',
        premultipliedAlpha: true,
        stencil: false,
    });
    if (context === null) throw new StageUnsupportedError();
    return context;
}
