import { describe, expect, it } from 'vitest';

import { englishMessages } from '~/lib/i18n/messages/en';
import { dutchMessages } from '~/lib/i18n/messages/nl';

type MessageTree = { readonly [key: string]: MessageTree | string };

const PLAIN_APOSTROPHE = /\p{L}'\p{L}/u;
const STRAIGHT_QUOTE = /"/u;
const PLACEHOLDER_NAME = /\{\s*\w+(?=[\s,}])/gu;
const TAG = /<[^>]*>/gu;
const ENGLISH_WORDS_TO_AVOID = new RegExp(
    [
        String.raw`\b(?:winrate|sign in|sign out|colour|favour|cancelled|periodised|optimise|runtime|rung|ruin first)\b`,
        String.raw`\b(?:base64|json|snapshot|unmodeled|modeled|root user|worker|expectancy|reward:risk|eod balance)s?\b`,
        String.raw`\b(?:finished attempt|firm statement)s?\b`,
        String.raw`\b(?:we|our|we’(?:ll|re|ve))\b`,
    ].join('|'),
    'iu',
);
const DUTCH_WORDS_TO_AVOID = new RegExp(
    [
        String.raw`\b(?:winrate|cushion|rung|ruin first|monthly net|runtime)\b`,
        String.raw`\b(?:base64|json|snapshot|expectancy|reward:risk|reward to risk|eod-saldo|dagslot|ladderraster|kopregel|rootgebruiker|rootrol)s?\b`,
        String.raw`gemodelleerd|\p{L}*sizing(?:beslissing|en)|\bde sizing\b|\bgeen sizing\b`,
        String.raw`\b(?:tijdvensters?|per venster|sectie|secties)\b`,
        String.raw`\b(?:afgelopen|afgeronde) (?:poging|account)`,
        String.raw`\b(?:inschrijv\p{L}*|opgegeven totaal|overzicht(?:en)? van (?:de |een )?firms?)\b`,
        String.raw`\b(?:we|wij|ons|onze)\b`,
    ].join('|'),
    'iu',
);
function pathsMatching(messages: MessageTree, pattern: RegExp): string[] {
    return shownTexts(messages)
        .filter(([, text]) => pattern.test(withoutNames(text)))
        .map(([path, text]) => `${path}: ${text}`);
}

function shownTexts(messages: MessageTree, prefix = ''): [string, string][] {
    return Object.entries(messages).flatMap(([key, value]) => {
        const path = prefix === '' ? key : `${prefix}.${key}`;
        return typeof value === 'string'
            ? [[path, value] satisfies [string, string]]
            : shownTexts(value, path);
    });
}

function withoutNames(text: string): string {
    return text.replaceAll(PLACEHOLDER_NAME, '').replaceAll(TAG, '');
}

describe('the wording of the message files', () => {
    it.each([
        ['English', englishMessages],
        ['Dutch', dutchMessages],
    ] as const)('writes curly apostrophes in %s', (_language, messages) => {
        expect(pathsMatching(messages, PLAIN_APOSTROPHE)).toEqual([]);
    });

    it.each([
        ['English', englishMessages],
        ['Dutch', dutchMessages],
    ] as const)('writes curly quotation marks in %s', (_language, messages) => {
        expect(pathsMatching(messages, STRAIGHT_QUOTE)).toEqual([]);
    });

    it('uses the plain American words of the glossary in English', () => {
        expect(pathsMatching(englishMessages, ENGLISH_WORDS_TO_AVOID)).toEqual(
            [],
        );
    });

    it('uses the Dutch words of the glossary in Dutch', () => {
        expect(pathsMatching(dutchMessages, DUTCH_WORDS_TO_AVOID)).toEqual([]);
    });
});
