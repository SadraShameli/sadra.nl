import {
    CanvasTexture,
    type Color,
    MathUtils,
    Mesh,
    MeshBasicMaterial,
    PlaneGeometry,
    SRGBColorSpace,
} from 'three';

import { clampUnit, easeOutExpo } from '~/lib/site/stage/MotionTrack';
import {
    context2d,
    createCanvas,
    type StageContext,
} from '~/lib/site/stage/StageCanvas';
import { type StagePalette } from '~/lib/site/stage/StagePalette';

const WIDTH = 2048;
const HEIGHT = 620;
const ANCHOR = 190;
const LINE = 232;
const SIZE = 224;
const BASELINE = 262;
const LETTER_SPACING = `${-0.05 * SIZE}px`;
const STACKED_LEFT = 362;
const STACKED_SLANT = 76;
const WORD_GAP = 52;
const WORD_DELAY = 0.085;
const FORESHORTENING = 1.55;
const ROOM = { above: 1.02, below: 0.42, side: 0.4 } as const;

const RISE = { drop: 1.3, duration: 1.35, turn: MathUtils.degToRad(9) };
const SLIDE = { duration: 1.6, push: 1.04, skew: MathUtils.degToRad(-24) };
const REVEAL_SECONDS = WORD_DELAY + SLIDE.duration;

export interface TitleText {
    readonly before: string;
    readonly emphasis: string;
}

interface PaintedWord {
    readonly font: string;
    readonly isEmphasis: boolean;
    readonly text: string;
}

interface WordPlace {
    readonly baseline: number;
    readonly left: number;
    readonly width: number;
}

export class PaintedTitle {
    private readonly canvas = createCanvas(WIDTH, HEIGHT);
    private elapsed = 0;
    private isPlaying = false;
    private isStacked = false;
    private readonly map = new CanvasTexture(this.canvas);
    private readonly paint = new MeshBasicMaterial({
        depthWrite: false,
        map: this.map,
        transparent: true,
    });
    private palette: null | StagePalette = null;
    private readonly words: readonly PaintedWord[];
    readonly mesh: Mesh;

    constructor({ before, emphasis }: TitleText, font: string, width: number) {
        this.words = [
            { font: `400 ${SIZE}px ${font}`, isEmphasis: false, text: before },
            {
                font: `italic 400 ${SIZE}px ${font}`,
                isEmphasis: true,
                text: emphasis,
            },
        ];
        this.map.colorSpace = SRGBColorSpace;
        this.map.anisotropy = 16;
        const depth = (width / WIDTH) * FORESHORTENING;
        this.mesh = new Mesh(
            new PlaneGeometry(width, HEIGHT * depth).translate(
                0,
                (ANCHOR - HEIGHT / 2) * depth,
                0,
            ),
            this.paint,
        );
        this.mesh.rotation.x = -Math.PI / 2;
    }

    private draw(): void {
        const { palette } = this;
        if (palette === null) return;
        const context = context2d(this.canvas);
        context.clearRect(0, 0, WIDTH, HEIGHT);
        const widths = this.words.map(({ font, text }) => {
            context.font = font;
            context.letterSpacing = LETTER_SPACING;
            return context.measureText(text).width;
        });
        const total = widths.reduce((sum, width) => sum + width, WORD_GAP);
        let left = (WIDTH - total) / 2;
        for (const [index, word] of this.words.entries()) {
            const width = widths[index] ?? 0;
            this.drawWord(
                context,
                word,
                this.isStacked
                    ? {
                          baseline: BASELINE + index * LINE,
                          left: STACKED_LEFT + index * STACKED_SLANT,
                          width,
                      }
                    : { baseline: BASELINE, left, width },
                this.elapsed - index * WORD_DELAY,
                word.isEmphasis ? palette.camel : palette.ink,
            );
            left += width + WORD_GAP;
        }
        this.map.needsUpdate = true;
    }

    private drawWord(
        context: StageContext,
        { font, isEmphasis, text }: PaintedWord,
        { baseline, left, width }: WordPlace,
        elapsed: number,
        color: Color,
    ): void {
        if (elapsed <= 0) return;
        const { duration } = isEmphasis ? SLIDE : RISE;
        const away = 1 - easeOutExpo(clampUnit(elapsed / duration));
        context.save();
        context.beginPath();
        context.rect(
            left - SIZE * ROOM.side,
            baseline - SIZE * ROOM.above,
            width + SIZE * ROOM.side * 2,
            SIZE * (ROOM.above + ROOM.below),
        );
        context.clip();
        if (isEmphasis) {
            context.translate(left + away * width * SLIDE.push, baseline);
            context.transform(1, 0, Math.tan(SLIDE.skew * away), 1, 0, 0);
        } else {
            context.translate(left, baseline + away * SIZE * RISE.drop);
            context.rotate(RISE.turn * away);
        }
        context.font = font;
        context.letterSpacing = LETTER_SPACING;
        context.fillStyle = `#${color.getHexString()}`;
        context.fillText(text, 0, 0);
        context.restore();
    }

    advance(passedSeconds: number): void {
        if (!this.isPlaying) return;
        this.elapsed += passedSeconds;
        this.isPlaying = this.elapsed < REVEAL_SECONDS;
        this.draw();
    }

    applyPalette(palette: StagePalette): void {
        this.palette = palette;
        this.draw();
    }

    arm(): void {
        if (this.elapsed === 0) return;
        this.elapsed = 0;
        this.isPlaying = false;
        this.draw();
    }

    dispose(): void {
        this.map.dispose();
    }

    fade(share: number): void {
        this.paint.opacity = share;
        this.mesh.visible = share > 0;
    }

    play(): void {
        if (this.elapsed === 0) this.isPlaying = true;
    }

    stack(isStacked: boolean): void {
        if (this.isStacked === isStacked) return;
        this.isStacked = isStacked;
        this.draw();
    }
}
