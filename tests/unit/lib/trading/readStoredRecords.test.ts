import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import {
    assessmentText,
    readAssessmentText,
} from '~/lib/trading/AssessmentText';
import { shownAssessment } from '~/lib/trading/planText';
import { readStoredAssessment } from '~/lib/trading/readStoredRecords';
import { hasUnreadableDetails } from '~/lib/trading/storedAssessment';
import { storedAssessmentResult } from '~/lib/trading/writeStoredAssessment';

import { assessment } from '../../app/trade-checklist/assessmentFixture';

const RR_NOTE = assessmentText('rrNote', { expected: 3 });
const RED_FLAG = assessmentText('distracted');
const dutch = textIn(Locale.Dutch, 'tradeChecklist');

const row = assessment({});
const result = {
    ...row.result,
    componentScores: {
        ...row.result.componentScores,
        rr: { ...row.result.componentScores.rr, note: RR_NOTE },
    },
    redFlags: [RED_FLAG],
};
const stored = storedAssessmentResult(result);

describe('a stored assessment row', () => {
    it('stays readable when it was written before translations existed', () => {
        const { messages: _messages, ...plain } = stored;
        const read = readStoredAssessment({ ...row, result: plain });
        expect(hasUnreadableDetails(read)).toBe(false);
        expect(read.result).toEqual(plain);
    });

    it('is shown in the language of the reader', () => {
        const read = readStoredAssessment({ ...row, result: stored });
        expect(hasUnreadableDetails(read)).toBe(false);
        expect(read.result).toEqual(result);
    });

    it('is shown in the language of the reader when a part is damaged', () => {
        const read = readStoredAssessment({
            ...row,
            answers: { ...row.answers, bias: 'damaged' },
            result: { ...stored, improvements: 'damaged' },
        });
        expect(hasUnreadableDetails(read)).toBe(true);
        expect(read.answers.bias).toBeNull();
        expect(read.result.redFlags).toEqual([RED_FLAG]);
        expect(
            readAssessmentText(
                dutch,
                read.result.componentScores.rr?.note ?? '',
            ),
        ).toBe('3,0R netto');
    });

    it('keeps its sentences when the messages themselves are damaged', () => {
        const read = readStoredAssessment({
            ...row,
            result: { ...stored, messages: 'damaged' },
        });
        expect(read.result.redFlags).toEqual(stored.redFlags);
    });

    it('translates the standard window names of a damaged row', () => {
        const read = readStoredAssessment({
            ...row,
            planSnapshot: { windows: row.planSnapshot.windows },
        });
        expect(hasUnreadableDetails(read)).toBe(true);
        expect(
            shownAssessment(dutch, read).planSnapshot.windows[0]?.label,
        ).toBe(dutch.t('plan.windows.w1'));
    });
});
