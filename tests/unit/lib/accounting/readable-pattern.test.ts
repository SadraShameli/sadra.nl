import { describe, expect, it } from 'vitest';

import { readablePatternParts } from '~/lib/accounting/core/rules/ReadablePattern';

describe('readablePatternParts', () => {
    it.each([
        ['my ?funded ?futures', ['my funded futures']],
        ['^amzn|amazon', ['amzn', 'amazon']],
        [String.raw`coolblue\s+b\.v\.`, ['coolblue b.v.']],
        ['apex.*funding$', ['apex … funding']],
        ['  topstep  ', ['topstep']],
    ])('reads %s as words', (pattern, words) => {
        expect(readablePatternParts(pattern)).toEqual(words);
    });

    it.each([
        '(uber|bolt)+',
        'ap[ae]x',
        'colou?r',
        String.raw`\d{4}`,
        'amazon|',
        '^$',
    ])('leaves %s as it is typed', (pattern) => {
        expect(readablePatternParts(pattern)).toBeNull();
    });
});
