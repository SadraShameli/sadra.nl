const PATTERN_PIECE = /(?:\\s| )[?*+]?|\\.|\.[*+]|[^\\][?*+]|[\s\S]/gu;
const GAP = /^(?:\\s| )[?*+]?$/u;
const ANYTHING = /^\.[*+]$/u;
const ESCAPED_SIGN = /^\\[^\w\s]$/u;
const SYNTAX = /[()*+?[\\\]{}]/u;

export function readablePatternParts(
    pattern: string,
): null | readonly string[] {
    const parts = [''];
    for (const [piece] of pattern.matchAll(PATTERN_PIECE)) {
        if (piece === '|') {
            parts.push('');
            continue;
        }
        const text = readableText(piece);
        if (text === null) return null;
        parts.push(`${parts.pop() ?? ''}${text}`);
    }
    const words = parts.map((part) => part.replaceAll(/\s+/gu, ' ').trim());
    return words.includes('') ? null : words;
}

function readableText(piece: string): null | string {
    if (piece === '^' || piece === '$') return '';
    if (GAP.test(piece)) return ' ';
    if (ANYTHING.test(piece)) return ' … ';
    if (ESCAPED_SIGN.test(piece)) return piece.slice(1);
    return SYNTAX.test(piece) ? null : piece;
}
