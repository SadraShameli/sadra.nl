import { type StagePulse } from './StagePulse';
import { type StageTokens } from './stageTokens';

export enum StageMotion {
    Full = 'full',
    Still = 'still',
}

export enum StageQuality {
    Compact = 'compact',
    Full = 'full',
}

export interface Stage {
    dispose: () => void;
    resize: (size: StageSize) => void;
    rest: () => void;
    setPointer: (x: number, y: number) => void;
    setProgress: (progress: number) => void;
    setTokens: (tokens: StageTokens) => void;
    start: () => void;
    stop: () => void;
}

export interface StageLook {
    readonly motion: StageMotion;
    readonly quality: StageQuality;
    readonly tokens: StageTokens;
}

export interface StageOptions<
    Canvas extends HTMLCanvasElement | OffscreenCanvas =
        HTMLCanvasElement | OffscreenCanvas,
> extends StageLook {
    readonly canvas: Canvas;
    readonly onLost: () => void;
    readonly pulse?: StagePulse;
}

export interface StageSize {
    readonly height: number;
    readonly overhang: number;
    readonly pixelRatio: number;
    readonly width: number;
}
