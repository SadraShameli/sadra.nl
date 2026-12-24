const ELLIPSIS = '…';
const ELLIPSIS_WIDTH = 0.6;
const UNKNOWN_WIDTH = 1.3;

const GLYPH_WIDTHS: readonly (readonly [RegExp, number])[] = [
    [/^[\s!"'(),\-.:;I[\]fijlt{|}]$/u, 0.37],
    [/^[+/37J\\_bceko-svx-z]$/u, 0.53],
    [/^[\da-ln-vx-z]$/u, 0.62],
    [/^[A-LN-VX-Z]$/u, 0.74],
    [/^\p{Lowercase}$/u, 0.85],
    [/^[%&@\p{Uppercase}]$/u, 1.01],
];

const graphemes = new Intl.Segmenter('en', { granularity: 'grapheme' });

export interface TextRoom {
    readonly fontSize: number;
    readonly width: number;
}

export function fitText(text: string, { fontSize, width }: TextRoom): string {
    const room = width / fontSize;
    let used = 0;
    let kept = '';
    for (const { segment } of graphemes.segment(text)) {
        used += glyphWidth(segment);
        if (used > room) return `${kept.trimEnd()}${ELLIPSIS}`;
        if (used + ELLIPSIS_WIDTH <= room) kept += segment;
    }
    return text;
}

export function textWidth(text: string): number {
    let width = 0;
    for (const { segment } of graphemes.segment(text)) {
        width += glyphWidth(segment);
    }
    return width;
}

function glyphWidth(grapheme: string): number {
    if (/^\p{Extended_Pictographic}/u.test(grapheme)) return UNKNOWN_WIDTH;
    const letter = grapheme.normalize('NFD').charAt(0);
    return (
        GLYPH_WIDTHS.find(([glyphs]) => glyphs.test(letter))?.[1] ??
        UNKNOWN_WIDTH
    );
}
