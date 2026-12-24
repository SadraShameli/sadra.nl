import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { assessmentResultSchema } from '~/lib/schemas/trading';
import { tradeAssessmentRowSchema } from '~/lib/schemas/tradingRows';
import {
    assessmentText,
    readAssessmentText,
} from '~/lib/trading/AssessmentText';
import { storedAssessmentResult } from '~/lib/trading/writeStoredAssessment';

const OLD_WEAKNESS = 'No defined draw on liquidity.';

const blank = { earned: 0, label: '', max: 0, note: '' };

const result = assessmentResultSchema.parse({
    componentScores: {
        bias: blank,
        context: blank,
        dol: blank,
        entry: blank,
        mental: blank,
        rr: { ...blank, note: assessmentText('rrNote', { expected: 3 }) },
        sl: blank,
        state: blank,
    },
    grade: 'B',
    improvements: [],
    recommendation: 'marginal',
    redFlags: [assessmentText('distracted')],
    score: 70,
    strengths: [],
    suggestedSizeMultiplier: 0.5,
    weaknesses: [OLD_WEAKNESS],
});

const { result: readStoredResult } = tradeAssessmentRowSchema.shape;

describe('a stored assessment', () => {
    it('holds plain English that every version of the site can show', () => {
        const { messages, ...stored } = storedAssessmentResult(result);
        expect(JSON.stringify(stored)).not.toContain('assessment-text');
        expect(stored.componentScores.rr.note).toBe('3.0R net');
        expect(Object.values(messages ?? {})).toHaveLength(2);
        expect(
            assessmentResultSchema.parse(storedAssessmentResult(result)),
        ).toEqual(stored);
    });

    it('comes back translatable, and an older row keeps its sentence', () => {
        const read = readStoredResult.parse(storedAssessmentResult(result));
        expect(read).toEqual(result);
        const dutch = textIn(Locale.Dutch, 'tradeChecklist');
        expect(readAssessmentText(dutch, read.componentScores.rr.note)).toBe(
            '3,0R netto',
        );
        expect(read.weaknesses).toEqual([OLD_WEAKNESS]);
    });
});
