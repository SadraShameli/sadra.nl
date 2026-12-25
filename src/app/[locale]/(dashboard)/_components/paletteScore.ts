const NAME_START = 1;
const NAME_WORD_START = 0.8;
const NAME_WORD_PART = 0.6;
const TOOL_WORD_START = 0.4;
const SHORTEST_PART = 3;
const LENGTH_WEIGHT = 0.01;
const MAX_LENGTH_PENALTY = 0.15;

const ACCENTS = /\p{Diacritic}/gu;
const WORD_BREAKS = /[^\p{L}\p{N}]+/u;

export function paletteScore(
    _value: string,
    search: string,
    [name = '', tool = '']: readonly string[] = [],
): number {
    const terms = wordsOf(search);
    if (terms.length === 0) return NAME_START;
    const nameWords = wordsOf(name);
    const toolWords = wordsOf(tool);
    const scores = terms.map((term) => termScore(term, nameWords, toolWords));
    return scores.includes(0)
        ? 0
        : scores.reduce((sum, score) => sum + score, 0) / scores.length;
}

function lengthPenalty(word: string, term: string): number {
    return Math.min(
        (word.length - term.length) * LENGTH_WEIGHT,
        MAX_LENGTH_PENALTY,
    );
}

function termScore(
    term: string,
    nameWords: readonly string[],
    toolWords: readonly string[],
): number {
    const position = nameWords.findIndex((word) => word.startsWith(term));
    if (position !== -1)
        return (
            (position === 0 ? NAME_START : NAME_WORD_START) -
            lengthPenalty(nameWords[position] ?? '', term)
        );
    const joinedWord =
        term.length < SHORTEST_PART
            ? undefined
            : nameWords.find((word) => word.includes(term));
    if (joinedWord !== undefined)
        return NAME_WORD_PART - lengthPenalty(joinedWord, term);
    const toolWord = toolWords.find((word) => word.startsWith(term));
    return toolWord === undefined
        ? 0
        : TOOL_WORD_START - lengthPenalty(toolWord, term);
}

function wordsOf(text: string): readonly string[] {
    return text
        .normalize('NFD')
        .replaceAll(ACCENTS, '')
        .toLowerCase()
        .split(WORD_BREAKS)
        .filter((word) => word !== '');
}
