import { CanvasTexture, SRGBColorSpace } from 'three';

import { DecorativeSeries } from '~/lib/site/DecorativeSeries';
import { context2d } from '~/lib/site/stage/StageCanvas';

const WIDTH = 512;
const HEIGHT = 288;
const TRACE = new DecorativeSeries(17).waveform(64);

export interface SensorDisplayLine {
    readonly label: string;
    readonly unit: string;
}

export class SensorDisplay {
    private readonly canvas = document.createElement('canvas');
    readonly texture = new CanvasTexture(this.canvas);

    constructor(private readonly font: string) {
        this.canvas.width = WIDTH;
        this.canvas.height = HEIGHT;
        this.texture.colorSpace = SRGBColorSpace;
    }

    dispose(): void {
        this.texture.dispose();
    }

    draw({ label, unit }: SensorDisplayLine, elapsedSeconds: number): void {
        const context = context2d(this.canvas);
        context.fillStyle = '#05070a';
        context.fillRect(0, 0, WIDTH, HEIGHT);
        context.fillStyle = '#f2ead9';
        context.textBaseline = 'top';
        context.textAlign = 'left';
        context.font = `500 44px ${this.font}`;
        context.fillText(label.toUpperCase(), 30, 34);
        context.textAlign = 'right';
        context.fillText(unit, WIDTH - 30, 34);
        const step = (WIDTH - 60) / TRACE.length;
        const shift = Math.floor(elapsedSeconds * 9);
        for (let index = 0; index < TRACE.length; index++) {
            const height =
                ((TRACE[(index + shift) % TRACE.length] ?? 0) / 100) * 130;
            context.fillRect(
                30 + index * step,
                200 - height / 2,
                step * 0.5,
                height,
            );
        }
        this.texture.needsUpdate = true;
    }
}
