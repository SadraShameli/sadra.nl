import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import {
    programDayName,
    programDescription,
    programName,
    programWeekName,
} from '~/lib/lifting/programs/BuiltInProgramText';
import { OFFICIAL_PROGRAMS } from '~/lib/lifting/programs/official';

const common = textIn(Locale.Dutch, 'common').t;
const lifting = textIn(Locale.Dutch, 'lifting').t;

describe('built-in programs', () => {
    it.each(OFFICIAL_PROGRAMS)(
        'has its own description in the language of the reader: $slug',
        (program) => {
            expect(programDescription(lifting, program)).not.toBe(
                program.description,
            );
        },
    );

    it('translates the names, weeks and days of a built-in program', () => {
        expect(programName(common, 'Push Pull Legs (6-day)')).toBe(
            'Push Pull Legs (6 dagen)',
        );
        expect(programWeekName(lifting, 'Cycle 2 · Week 3', 7)).toBe(
            'Cyclus 2 · Week 3',
        );
        expect(programDayName(lifting, 'Upper A')).toBe('Bovenlichaam A');
    });

    it('keeps the texts somebody wrote', () => {
        expect(programName(common, 'My plan')).toBe('My plan');
        expect(programWeekName(lifting, 'Heavy week', 1)).toBe('Heavy week');
        expect(
            programDescription(lifting, { description: 'Mine', slug: 'mine' }),
        ).toBe('Mine');
    });
});
