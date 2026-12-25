import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import {
    assessmentText,
    codeList,
    readAssessmentText,
} from '~/lib/trading/AssessmentText';

const english = textIn(Locale.English, 'tradeChecklist');
const dutch = textIn(Locale.Dutch, 'tradeChecklist');

describe('stored assessment reasons', () => {
    it('are read in the language of the reader', () => {
        const stored = assessmentText('rrBelowMinimum', {
            expected: 1.5,
            minimum: 2.5,
        });
        expect(readAssessmentText(english, stored)).toBe(
            'Expected 1.5R is below the minimum of your plan, 2.5R.',
        );
        expect(readAssessmentText(dutch, stored)).toBe(
            'De verwachte 1,5R ligt onder het minimum van je plan, 2,5R.',
        );
    });

    it('keep one decimal on the expected R', () => {
        const stored = assessmentText('rrNote', { expected: 3 });
        expect(readAssessmentText(english, stored)).toBe('3.0R net');
    });

    it('translate the codes listed inside a reason', () => {
        const flags = assessmentText('mentalFlagged', {
            flags: codeList(['hesitation', 'distracted']),
        });
        expect(readAssessmentText(english, flags)).toBe(
            'State of mind: hesitation, distraction.',
        );
        expect(readAssessmentText(dutch, flags)).toBe(
            'Gemoedstoestand: aarzeling, afleiding.',
        );
        const direction = assessmentText('biasAligned', {
            direction: 'bullish',
        });
        expect(readAssessmentText(english, direction)).toBe(
            'The weekly and daily direction agree: up.',
        );
        expect(readAssessmentText(dutch, direction)).toBe(
            'De richting per week en per dag is gelijk: omhoog.',
        );
        const confluences = assessmentText('confluencesStacked', {
            confluences: codeList(['OB', 'Trend line', 'NWOG']),
            count: 3,
        });
        expect(readAssessmentText(english, confluences)).toBe(
            '3 reasons at the entry (OB, Trend line, NWOG).',
        );
        expect(readAssessmentText(dutch, confluences)).toBe(
            '3 redenen bij de instap (OB, Trend line, NWOG).',
        );
    });

    it('show the sentence of a row saved before reasons were codes', () => {
        const sentence = 'No price target chosen.';
        expect(readAssessmentText(dutch, sentence)).toBe(sentence);
        expect(readAssessmentText(dutch, '')).toBe('');
    });
});
