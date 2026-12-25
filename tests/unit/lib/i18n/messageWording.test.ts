import { describe, expect, it } from 'vitest';

import { englishMessages } from '~/lib/i18n/messages/en';
import { dutchMessages } from '~/lib/i18n/messages/nl';

type MessageTree = { readonly [key: string]: MessageTree | string };

const GROUPS_WITH_CODE_NAMES: ReadonlySet<string> = new Set(['errors']);

const PLAIN_APOSTROPHE = /\p{L}'\p{L}/u;
const PLACEHOLDER_NAME = /\{\s*\w+(?=[\s,}])/gu;
const TAG = /<[^>]*>/gu;
const ENGLISH_WORDS_TO_AVOID =
    /\b(?:winrate|sign in|sign out|colour|favour|cancelled|periodised|optimise|runtime|rung|ruin first)\b/iu;
const DUTCH_WORDS_TO_AVOID =
    /\b(?:winrate|cushion|rung|ruin first|monthly net|runtime)\b/iu;

function pathsMatching(messages: MessageTree, pattern: RegExp): string[] {
    return shownTexts(messages)
        .filter(([, text]) => pattern.test(withoutNames(text)))
        .map(([path, text]) => `${path}: ${text}`);
}

function shownTexts(messages: MessageTree, prefix = ''): [string, string][] {
    return Object.entries(messages).flatMap(([key, value]) => {
        const path = prefix === '' ? key : `${prefix}.${key}`;
        if (GROUPS_WITH_CODE_NAMES.has(path)) return [];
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

    it('uses the plain American words of the glossary in English', () => {
        expect(pathsMatching(englishMessages, ENGLISH_WORDS_TO_AVOID)).toEqual(
            [],
        );
    });

    it('uses the Dutch words of the glossary in Dutch', () => {
        expect(pathsMatching(dutchMessages, DUTCH_WORDS_TO_AVOID)).toEqual([]);
    });
});
