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
import { mergeStillParts } from './mergeStillParts';
import { damp } from './MotionTrack';
import { type StageCanvas } from './StageCanvas';
import {
    type Stage,
    StageMotion,
    type StageOptions,
    StageQuality,
    type StageSize,
} from './StageOptions';
import { createStagePalette, type StagePalette } from './StagePalette';
import { ScreenPulse, type StagePulse } from './StagePulse';
import { type StageTokens } from './stageTokens';
import { WorkSlice } from './WorkSlice';

const PROGRESS_RATE = 7;
const POINTER_RATE = 4;
const MAX_DELTA_SECONDS = 1 / 20;
const MINIMUM_RESOLUTION_SHARE = 0.55;
const STILL_FRAME_MS = 1000;
const MS_PER_SECOND = 1000;
const WIDE_STAGE_ASPECT = 0.9;
const WIDE_STAGE_WIDTH = 560;

export interface StageFrame {
    readonly deltaSeconds: number;
    readonly elapsedSeconds: number;
    readonly passedSeconds: number;
    readonly pointerX: number;
    readonly pointerY: number;
    readonly progress: number;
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

const LIGHT_ROOM_SHARE = 0.75;
const DARK_ROOM_COLOR = '#4a4a4a';

export abstract class StageScene implements Stage {
    private readonly budget = new FrameBudget(MINIMUM_RESOLUTION_SHARE);
    private environment: null | WebGLRenderTarget = null;
    private readonly context: WebGL2RenderingContext;
    private readonly environments: PMREMGenerator;
    private framedHeight = 1;
    private height = 1;
    private isPrepared = false;
    private isStale = true;
    private lastTimestamp: null | number = null;
    private readonly lifetime = new AbortController();
    private palette: StagePalette;
    private pixelRatio = 1;
    private pointer = { x: 0, y: 0 };
    private pointerTarget = { x: 0, y: 0 };
    private progress = 0;
    private progressTarget = 0;
    private readonly pulse: StagePulse;
    private redraw = 0;
    private readonly renderer: WebGLRenderer;
    private running = false;
    private readonly slice = new WorkSlice();
    private stillTimer: ReturnType<typeof setInterval> | undefined;
    private width = 1;
    private readonly tick = (timestamp: number): void => {
        if (!this.running) return;
        const elapsed =
            this.lastTimestamp === null
                ? 0
                : (timestamp - this.lastTimestamp) / MS_PER_SECOND;
        this.lastTimestamp = timestamp;
        if (this.budget.record(elapsed)) this.applyResolution();
        this.render(Math.min(MAX_DELTA_SECONDS, elapsed), elapsed);
    };
    protected readonly camera: PerspectiveCamera;
    protected elapsedSeconds = 0;
    protected readonly motion: StageMotion;
    protected readonly quality: StageQuality;
    protected readonly scene = new Scene();

    constructor(options: StageOptions, fieldOfView: number) {
        this.motion = options.motion;
        this.palette = createStagePalette(options.tokens);
        this.quality = options.quality;
        this.pulse = options.pulse ?? new ScreenPulse();
        this.context = openContext(options.canvas);
        this.renderer = new WebGLRenderer({
            canvas: options.canvas,
            context: this.context,
        });
        this.renderer.debug.checkShaderErrors =
            process.env.NODE_ENV !== 'production';
        this.renderer.setClearColor(0x00_00_00, 0);
        this.renderer.toneMapping = NeutralToneMapping;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = PCFShadowMap;
        this.environments = new PMREMGenerator(this.renderer);
        this.camera = new PerspectiveCamera(fieldOfView, 1, 0.1, 60);
        this.watchContext(options);
    }

    private applyResolution(): void {
        const ratio = Math.min(this.pixelRatio, PIXEL_RATIO_CAP[this.quality]);
        this.renderer.setPixelRatio(ratio * this.budget.resolutionShare);
        this.renderer.setSize(this.width, this.height, false);
    }

    private async assemble(): Promise<void> {
        await this.slice.breathe();
        mergeStillParts(this.scene);
        await this.slice.breathe();
        this.refreshPalette();
        await this.slice.breathe();
        await this.renderer.compileAsync(this.scene, this.camera);
        await this.warmUp();
        this.isPrepared = true;
    }

    private createEnvironment(palette: StagePalette): WebGLRenderTarget {
        const room = new Scene();
        const warm = new Color('#f7f7f7');
        const walls = new MeshBasicMaterial({
            color:
                palette.mode === ColorMode.Dark
                    ? new Color(DARK_ROOM_COLOR)
                    : palette.ground.clone().multiplyScalar(LIGHT_ROOM_SHARE),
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
        const target = this.environments.fromScene(room, 0.02);
        disposeTree(room);
        return target;
    }

    private refreshPalette(): void {
        if (!this.isStale) return;
        this.isStale = false;
        this.environment?.dispose();
        this.environment = this.createEnvironment(this.palette);
        this.scene.environment = this.environment.texture;
        this.applyPalette(this.palette);
    }

    private render(deltaSeconds: number, passedSeconds = deltaSeconds): void {
        if (!this.isPrepared) return;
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
            passedSeconds,
            pointerX: this.pointer.x,
            pointerY: this.pointer.y,
            progress: this.progress,
        });
        this.renderer.render(this.scene, this.camera);
    }

    private async warmUp(): Promise<void> {
        const meshes: Mesh[] = [];
        const hidden: Object3D[] = [];
        this.scene.traverse((object) => {
            if (!object.visible) hidden.push(object);
            object.visible = true;
            if (object instanceof Mesh) meshes.push(object as Mesh);
        });
        const culled = meshes.filter((mesh) => mesh.frustumCulled);
        for (const mesh of meshes) {
            mesh.layers.disableAll();
            mesh.frustumCulled = false;
        }
        for (const mesh of meshes) {
            mesh.layers.enable(0);
            this.renderer.render(this.scene, this.camera);
            mesh.layers.disableAll();
            await this.slice.breathe();
        }
        for (const mesh of meshes) mesh.layers.enable(0);
        for (const mesh of culled) mesh.frustumCulled = true;
        for (const object of hidden) object.visible = false;
    }

    private watchContext({ canvas, onLost }: StageOptions): void {
        const target: EventTarget = canvas;
        target.addEventListener(
            'webglcontextlost',
            (event) => {
                event.preventDefault();
                this.stop();
                onLost();
            },
            { signal: this.lifetime.signal },
        );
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

    protected redrawStill(): void {
        if (
            !this.running ||
            this.motion !== StageMotion.Still ||
            this.redraw !== 0
        )
            return;
        this.redraw = requestAnimationFrame(() => {
            this.redraw = 0;
            this.render(0);
        });
    }

    protected abstract update(frame: StageFrame): void;

    dispose(): void {
        this.lifetime.abort();
        this.stop();
        disposeTree(this.scene);
        this.environment?.dispose();
        this.environments.dispose();
        this.renderer.dispose();
        this.renderer.forceContextLoss();
    }

    resize({ height, overhang, pixelRatio, width }: StageSize): void {
        const framedHeight = height - overhang;
        if (width === 0 || framedHeight <= 0) return;
        this.width = width;
        this.framedHeight = framedHeight;
        this.height = height;
        this.pixelRatio = pixelRatio;
        this.applyResolution();
        this.frameView();
        this.layout(width, framedHeight);
        if (!this.running || this.motion === StageMotion.Still) this.render(0);
    }

    async prepare(): Promise<void> {
        try {
            await this.assemble();
        } catch (error) {
            this.dispose();
            throw error;
        }
    }

    rest(): void {
        this.renderer.setSize(1, 1, false);
    }

    setTokens(tokens: StageTokens): void {
        this.palette = createStagePalette(tokens);
        this.isStale = true;
        if (!this.running) return;
        this.refreshPalette();
        if (this.motion === StageMotion.Still) this.render(0);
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
        this.refreshPalette();
        if (this.motion === StageMotion.Still) {
            this.render(0);
            this.stillTimer = setInterval(() => this.render(0), STILL_FRAME_MS);
            return;
        }
        this.lastTimestamp = null;
        this.pulse.start(this.context, this.tick);
    }

    stop(): void {
        this.running = false;
        clearInterval(this.stillTimer);
        this.pulse.stop();
        cancelAnimationFrame(this.redraw);
        this.redraw = 0;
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

function openContext(canvas: StageCanvas): WebGL2RenderingContext {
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
