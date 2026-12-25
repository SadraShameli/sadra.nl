import { describe, expect, it } from 'vitest';

import type { TradeAssessmentRow } from '~/lib/trading/types';

import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { readAssessmentText } from '~/lib/trading/AssessmentText';
import { explainedResult } from '~/lib/trading/explainedResult';

import { assessment } from '../../app/trade-checklist/assessmentFixture';

const english = textIn(Locale.English, 'tradeChecklist');

function olderRow(): TradeAssessmentRow {
    const row = assessment();
    const { componentScores } = row.result;
    return {
        ...row,
        result: {
            ...row.result,
            componentScores: {
                ...componentScores,
                bias: {
                    ...componentScores.bias,
                    earned: 4,
                    note: 'Partly the same direction',
                },
                state: { ...componentScores.state, note: '' },
            },
            strengths: ['The entry is in a price gap (fair value gap).'],
        },
    };
}

describe('the explanation of a saved assessment', () => {
    it('comes from the answers, for every part, and keeps the points', () => {
        const { componentScores, strengths } = explainedResult(olderRow());
        const noteOf = (part: 'bias' | 'state') =>
            readAssessmentText(english, componentScores[part]?.note ?? '');
        expect(componentScores.bias?.earned).toBe(4);
        expect(noteOf('bias')).toBe('Week and day agree');
        expect(noteOf('state')).toBe(
            'Stops taken first, last move toward the target, setup fits the day',
        );
        expect(
            strengths.map((reason) => readAssessmentText(english, reason)),
        ).not.toContain('The entry is in a price gap (fair value gap).');
    });

    it('stays as it was when the answers now give another verdict', () => {
        const row = assessment();
        const ruledOut = {
            ...row,
            result: { ...row.result, redFlags: ['An older rule.'] },
        };
        expect(explainedResult(ruledOut)).toBe(ruledOut.result);
    });
});
