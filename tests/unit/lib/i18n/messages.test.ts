import { createTranslator } from 'next-intl';
import { describe, expect, it } from 'vitest';

import { Locale, LOCALES } from '~/lib/i18n/Locale';
import { messagesIn } from '~/lib/i18n/messages';

const BRACE = /[{}]/gu;
const PLACEHOLDER = /\{\s*(\w+)\s*(?:,\s*(\w+))?/uy;
const TAG = /<\/?(\w+)\s*\/?>/gu;
const DIGITS = /\d+/gu;

type FlatMessages = ReadonlyMap<string, string>;

function figures(message: string): string {
    return sorted(message.match(DIGITS) ?? []).join(',');
}

function flatMessages(locale: Locale): FlatMessages {
    return new Map(flatten(messagesIn(locale)));
}

function flatten(source: object, prefix = ''): [string, string][] {
    return Object.entries(source).flatMap(([key, value]: [string, unknown]) => {
        const path = prefix === '' ? key : `${prefix}.${key}`;
        if (typeof value === 'string') return [[path, value]];
        if (typeof value === 'object' && value !== null) {
            return flatten(value, path);
        }
        throw new TypeError(`${path} is neither text nor a group`);
    });
}

function placeholders(message: string): string[] {
    const found = new Set<string>();
    let depth = 0;
    for (const { 0: brace, index } of message.matchAll(BRACE)) {
        if (brace === '}') {
            depth -= 1;
            continue;
        }
        if (depth % 2 === 0) {
            PLACEHOLDER.lastIndex = index;
            const [, name = '', type = ''] = PLACEHOLDER.exec(message) ?? [];
            found.add(`${name}:${type}`);
        }
        depth += 1;
    }
    return sorted(found);
}

function sorted(texts: Iterable<string>): string[] {
    return [...texts].toSorted((a, b) => a.localeCompare(b));
}

function tags(message: string): string[] {
    return sorted(new Set(message.matchAll(TAG).map(([, name = '']) => name)));
}

const english = flatMessages(Locale.English);
const dutch = flatMessages(Locale.Dutch);

describe('the message catalogs', () => {
    it('hold the same keys in every locale', () => {
        expect(sorted(dutch.keys())).toEqual(sorted(english.keys()));
    });

    it('take the same values and tags in every locale', () => {
        const mismatched = [...english]
            .filter(([key, message]) => {
                const translated = dutch.get(key) ?? '';
                return (
                    placeholders(message).join(',') !==
                        placeholders(translated).join(',') ||
                    tags(message).join(',') !== tags(translated).join(',')
                );
            })
            .map(([key]) => key);
        expect(mismatched).toEqual([]);
    });

    it('state the same figures in every locale', () => {
        const mismatched = [...english]
            .filter(
                ([key, message]) =>
                    figures(message) !== figures(dutch.get(key) ?? ''),
            )
            .map(([key]) => key);
        expect(mismatched).toEqual([]);
    });

    it.each(LOCALES)('parse as ICU messages in %s', (locale) => {
        const failures: string[] = [];
        for (const [key, message] of flatMessages(locale)) {
            const t = createTranslator({
                locale,
                messages: { message },
                onError: (error) => {
                    if (error.originalMessage?.includes('was not provided'))
                        return;
                    failures.push(`${key}: ${error.message}`);
                },
            });
            t.markup('message', new Proxy({}, valuesFor(message)));
        }
        expect(failures).toEqual([]);
    });
});

function valuesFor(message: string): ProxyHandler<object> {
    const tagNames = new Set(tags(message));
    return {
        get: (_, name) =>
            typeof name === 'string' && tagNames.has(name)
                ? (chunks: string) => chunks
                : 1,
        getOwnPropertyDescriptor: () => ({
            configurable: true,
            enumerable: true,
        }),
        has: () => true,
    };
}
