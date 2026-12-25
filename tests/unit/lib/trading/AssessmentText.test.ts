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

    it.each([
        [3, '3R net', '3R netto'],
        [0.85, '0.85R net', '0,85R netto'],
        [1.95, '1.95R net', '1,95R netto'],
    ])('write an expected %f R as step 8 does', (expected, net, netto) => {
        const stored = assessmentText('rrNote', { expected });
        expect(readAssessmentText(english, stored)).toBe(net);
        expect(readAssessmentText(dutch, stored)).toBe(netto);
    });

    it.each([
        [0, 'No price zone protects the stop.'],
        [1, 'Only 1 of the 3 price zones protects the stop.'],
        [2, 'Only 2 of the 3 price zones protect the stop.'],
    ])('count %i price zones that protect the stop', (count, sentence) => {
        const stored = assessmentText('stopUnderProtected', {
            count,
            required: 3,
        });
        expect(readAssessmentText(english, stored)).toBe(sentence);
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
