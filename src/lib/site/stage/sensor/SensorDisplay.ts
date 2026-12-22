import { CanvasTexture, SRGBColorSpace } from 'three';

import { DecorativeSeries } from '~/lib/site/DecorativeSeries';
import { context2d } from '~/lib/site/stage/StageCanvas';

import { pixelTextWidth, plotPixelText } from './PixelFont';

const COLUMNS = 128;
const ROWS = 64;
const PIXEL = 8;
const LIT = PIXEL - 1.5;
const MARGIN = 3;
const TEXT_TOP = 4;
const TRACE_MIDDLE = 40;
const TRACE_REACH = 20;
const BAR_PITCH = 3;
const BAR_WIDTH = 2;
const STEPS_PER_SECOND = 9;
const BAR_COUNT = Math.floor((COLUMNS - MARGIN * 2 + 1) / BAR_PITCH);
const TRACE = new DecorativeSeries(17).waveform(64);

export interface SensorDisplayLine {
    readonly label: string;
    readonly unit: string;
}

export class SensorDisplay {
    private readonly canvas = document.createElement('canvas');
    private drawn = '';
    readonly texture = new CanvasTexture(this.canvas);

    constructor() {
        this.canvas.width = COLUMNS * PIXEL;
        this.canvas.height = ROWS * PIXEL;
        this.texture.colorSpace = SRGBColorSpace;
        this.texture.anisotropy = 8;
    }

    dispose(): void {
        this.texture.dispose();
    }

    draw({ label, unit }: SensorDisplayLine, elapsedSeconds: number): void {
        const shift = Math.floor(elapsedSeconds * STEPS_PER_SECOND);
        const frame = `${label}|${unit}|${String(shift)}`;
        if (frame === this.drawn) return;
        this.drawn = frame;
        const context = context2d(this.canvas);
        context.fillStyle = '#060504';
        context.fillRect(0, 0, this.canvas.width, this.canvas.height);
        context.fillStyle = '#f0e4cd';
        const plot = (x: number, y: number): void => {
            context.fillRect(x * PIXEL, y * PIXEL, LIT, LIT);
        };
        plotPixelText(label.toUpperCase(), MARGIN, TEXT_TOP, plot);
        plotPixelText(
            unit,
            COLUMNS - MARGIN - pixelTextWidth(unit),
            TEXT_TOP,
            plot,
        );
        for (let bar = 0; bar < BAR_COUNT; bar++) {
            const level = TRACE[(bar + shift) % TRACE.length] ?? 0;
            const reach = Math.max(1, Math.round((level / 100) * TRACE_REACH));
            for (let x = 0; x < BAR_WIDTH; x++)
                for (let y = -reach; y < reach; y++)
                    plot(MARGIN + bar * BAR_PITCH + x, TRACE_MIDDLE + y);
        }
        this.texture.needsUpdate = true;
    }
}
