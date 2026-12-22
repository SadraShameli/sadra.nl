import { type CanvasTexture } from 'three';

export type StageCanvas = HTMLCanvasElement | OffscreenCanvas;
export type StageContext =
    CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export type StageTexture = CanvasTexture<StageCanvas>;

export class StageCanvasUnavailableError extends Error {
    constructor() {
        super('The browser refused a 2D canvas context for a stage texture');
        this.name = 'StageCanvasUnavailableError';
    }
}

export function context2d(canvas: StageCanvas): StageContext {
    const context = canvas.getContext('2d');
    if (context === null) throw new StageCanvasUnavailableError();
    return context;
}

export function createCanvas(width: number, height: number): StageCanvas {
    if (typeof document === 'undefined')
        return new OffscreenCanvas(width, height);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
}

export function squareCanvas(size: number): StageCanvas {
    return createCanvas(size, size);
}
