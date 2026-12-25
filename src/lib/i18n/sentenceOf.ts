const SENTENCE_END = /[.!?…]$/u;

export function sentenceOf(text: string): string {
    const trimmed = text.trim();
    if (trimmed === '') return '';
    const started = `${trimmed.charAt(0).toUpperCase()}${trimmed.slice(1)}`;
    return SENTENCE_END.test(started) ? started : `${started}.`;
}
