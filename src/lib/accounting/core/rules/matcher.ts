const normalise = (s: string): string => s.toLowerCase().replaceAll(' ', '');

const MAX_MATCHED_MERCHANT_LENGTH = 512;

const PATTERN_TOKEN =
    /\\.|\[(?:[^\]\\]|\\.)*\]|\((?:\?(?:<?[!=]|<[^>]*>|[a-z-]*:))?|(?:[*+?]|\{\d+(?:,\d*)?\})\??|[\s\S]/gu;

const INVALID_PATTERN = 'Match is not a valid regular expression';

const SLOW_PATTERN =
    'Match repeats a group that can match in more than one way, such as (a+)+ or (a|b)+, which can stall an import. Repeat a character class such as [ab]+ instead, or remove the repetition.';

const COUNTED_QUANTIFIER = /^\{(\d+)(?:(,)(\d*))?\}/u;

export interface RuleMatcher {
    matches(merchant: string): boolean;
}

export class ContainsMatcher implements RuleMatcher {
    constructor(private readonly pattern: string) {}

    matches(merchant: string): boolean {
        return normalise(merchant).includes(normalise(this.pattern));
    }
}

export class ExactMatcher implements RuleMatcher {
    constructor(private readonly pattern: string) {}

    matches(merchant: string): boolean {
        return normalise(merchant) === normalise(this.pattern);
    }
}

export class RegexMatcher implements RuleMatcher {
    private readonly regex: RegExp;

    constructor(pattern: string) {
        this.regex = new RegExp(pattern, 'i');
    }

    matches(merchant: string): boolean {
        return this.regex.test(merchant.slice(0, MAX_MATCHED_MERCHANT_LENGTH));
    }
}

export const MATCH_TYPES = ['contains', 'exact', 'regex'] as const;

export type MatchType = (typeof MATCH_TYPES)[number];

interface Repetition {
    readonly max: number;
    readonly min: number;
}

export function rulePatternProblem(
    matchType: MatchType,
    pattern: string,
): null | string {
    if (matchType !== 'regex') return null;
    try {
        new RegExp(pattern, 'i');
        return hasRepeatedAmbiguousGroup(pattern) ? SLOW_PATTERN : null;
    } catch (error) {
        if (error instanceof SyntaxError) return INVALID_PATTERN;
        throw error;
    }
}

function hasRepeatedAmbiguousGroup(pattern: string): boolean {
    const enclosing: boolean[] = [];
    let isAmbiguous = false;
    let hasClosedAmbiguousGroup = false;
    for (const [token] of pattern.matchAll(PATTERN_TOKEN)) {
        const repetition = repetitionOf(token);
        if (repetition !== null) {
            if (hasClosedAmbiguousGroup && repetition.max > 1) return true;
            isAmbiguous ||= repetition.min !== repetition.max;
            hasClosedAmbiguousGroup = false;
            continue;
        }
        hasClosedAmbiguousGroup = token === ')' && isAmbiguous;
        if (token.startsWith('(')) {
            enclosing.push(isAmbiguous);
            isAmbiguous = false;
        } else if (token === ')') {
            isAmbiguous = enclosing.pop() === true || isAmbiguous;
        } else if (token === '|') {
            isAmbiguous = true;
        }
    }
    return false;
}

const SYMBOL_REPETITIONS: ReadonlyMap<string, Repetition> = new Map([
    ['*', { max: Infinity, min: 0 }],
    ['+', { max: Infinity, min: 1 }],
    ['?', { max: 1, min: 0 }],
]);

function repetitionOf(token: string): null | Repetition {
    const symbol = SYMBOL_REPETITIONS.get(token.charAt(0));
    if (symbol !== undefined) return symbol;
    const counted = COUNTED_QUANTIFIER.exec(token);
    if (counted === null) return null;
    const [, lower, separator, upper] = counted;
    const min = Number(lower);
    if (separator === undefined) return { max: min, min };
    return { max: upper === '' ? Infinity : Number(upper), min };
}

export const MatcherFactory = {
    create(matchType: MatchType, pattern: string): RuleMatcher {
        switch (matchType) {
            case 'contains': {
                return new ContainsMatcher(pattern);
            }
            case 'exact': {
                return new ExactMatcher(pattern);
            }
            case 'regex': {
                return new RegexMatcher(pattern);
            }
        }
    },
};
