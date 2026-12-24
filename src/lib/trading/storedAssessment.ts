import {
    type Answers,
    type AssessmentResult,
    type TimeWindow,
} from '~/lib/schemas/trading';
import {
    type ExecutionDeviation,
    type TradeAssessmentRow,
} from '~/lib/trading/types';

export interface PartialAssessmentDetails {
    readonly answers: { readonly [K in keyof Answers]: Answers[K] | null };
    readonly executionDeviations: ExecutionDeviation[] | null;
    readonly hasUnreadableDetails: true;
    readonly planSnapshot: { readonly windows: TimeWindow[] };
    readonly result: Pick<
        AssessmentResult,
        'redFlags' | 'strengths' | 'weaknesses'
    > & {
        readonly componentScores: Partial<AssessmentResult['componentScores']>;
    };
}

export type StoredAssessment = PartialAssessment | TradeAssessmentRow;

type PartialAssessment = Omit<
    TradeAssessmentRow,
    keyof PartialAssessmentDetails
> &
    PartialAssessmentDetails;

export function hasUnreadableDetails<Details extends object>(
    details: Details,
): details is Extract<Details, PartialAssessmentDetails> {
    return 'hasUnreadableDetails' in details;
}
