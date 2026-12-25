import { scoreAssessment } from './scoring';
import {
    hasUnreadableDetails,
    type StoredAssessment,
} from './storedAssessment';
import {
    type AssessmentResult,
    type ComponentScore,
    type WeightCategory,
} from './types';

export function explainedResult(
    row: StoredAssessment,
): StoredAssessment['result'] {
    if (hasUnreadableDetails(row)) return row.result;
    const { result } = row;
    const explained = scoreAssessment(row.planSnapshot, row.answers);
    if (isRuledOut(explained) !== isRuledOut(result)) return result;
    const noted = (category: WeightCategory): ComponentScore => ({
        ...result.componentScores[category],
        note: explained.componentScores[category].note,
    });
    return {
        ...result,
        componentScores: {
            bias: noted('bias'),
            context: noted('context'),
            dol: noted('dol'),
            entry: noted('entry'),
            mental: noted('mental'),
            rr: noted('rr'),
            sl: noted('sl'),
            state: noted('state'),
        },
        improvements: explained.improvements,
        redFlags: explained.redFlags,
        strengths: explained.strengths,
        weaknesses: explained.weaknesses,
    };
}

function isRuledOut({ redFlags }: AssessmentResult): boolean {
    return redFlags.length > 0;
}
