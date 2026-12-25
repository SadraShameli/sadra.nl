import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { OFFICIAL_PROGRAMS } from '~/lib/lifting/programs/official';
import { blockSummary } from '~/lib/lifting/programs/programLifts';

const english = textIn(Locale.English, 'lifting');
const dutch = textIn(Locale.Dutch, 'lifting');

describe('the sets of a program in words', () => {
    it('names the reps to reach in the last heavy set of 5/3/1', () => {
        const program = OFFICIAL_PROGRAMS.find(
            ({ slug }) => slug === '531-bbb',
        );
        const heaviest = program?.schedule.weeks
            .slice(0, 3)
            .map(({ days }) => days[0]?.blocks[2]);
        expect(
            heaviest?.map((block) => block && blockSummary(english, block)),
        ).toEqual([
            '5 or more, as many as you can',
            '3 or more, as many as you can',
            '1 or more, as many as you can',
        ]);
    });

    it('names the effort of a set', () => {
        expect(
            blockSummary(dutch, {
                exerciseSlug: 'barbell-row',
                kind: 'pyramid',
                setSchemes: [{ reps: 8 }, { reps: 6, rpe: 7.5 }],
            }),
        ).toBe('1 × 8, 1 × 6, zwaarte 7,5/10');
    });
});
