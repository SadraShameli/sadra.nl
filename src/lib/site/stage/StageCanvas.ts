export class StageCanvasUnavailableError extends Error {
    constructor() {
        super('The browser refused a 2D canvas context for a stage texture');
        this.name = 'StageCanvasUnavailableError';
    }
}

export function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
    const context = canvas.getContext('2d');
    if (context === null) throw new StageCanvasUnavailableError();
    return context;
}

export function squareCanvas(size: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    return canvas;
}
