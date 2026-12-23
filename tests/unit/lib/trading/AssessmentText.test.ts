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
            'Expected 1.5R is below plan minimum of 2.5R.',
        );
        expect(readAssessmentText(dutch, stored)).toBe(
            'Verwachte 1,5R ligt onder het minimum van je plan van 2,5R.',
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
            'Mental flags raised: hesitation, lack of focus.',
        );
        expect(readAssessmentText(dutch, flags)).toBe(
            'Mentale signalen aangegeven: aarzeling, gebrek aan focus.',
        );
        const confluences = assessmentText('confluencesStacked', {
            confluences: codeList(['OB', 'Trendline liquidity', 'NWOG']),
            count: 3,
        });
        expect(readAssessmentText(english, confluences)).toBe(
            '3 confluences stacked at entry (OB, Trendline liquidity, NWOG).',
        );
        expect(readAssessmentText(dutch, confluences)).toBe(
            '3 confluences vallen samen bij de entry (OB, Trendlijnliquiditeit, NWOG).',
        );
    });

    it('show the sentence of a row saved before reasons were codes', () => {
        const sentence = 'No defined draw on liquidity.';
        expect(readAssessmentText(dutch, sentence)).toBe(sentence);
        expect(readAssessmentText(dutch, '')).toBe('');
    });
});
