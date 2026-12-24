import {
    type FundedCandidateLabel,
    FundedCandidateLabelKind,
    fundedCandidateLabelText,
} from '~/lib/prop-calculator/optimize';

import { ENGINE_TEXT } from './engineText';

export function flatLabel(dollars: number): FundedCandidateLabel {
    return {
        dollars,
        kind: FundedCandidateLabelKind.Flat,
        placement: null,
    };
}

export function labelText(label: FundedCandidateLabel): string {
    return fundedCandidateLabelText(ENGINE_TEXT, label);
}

export function ladderLabel(...rungs: readonly number[]): FundedCandidateLabel {
    return {
        kind: FundedCandidateLabelKind.Ladder,
        placement: null,
        rungs,
    };
}

export function percentLabel(percent: number): FundedCandidateLabel {
    return { kind: FundedCandidateLabelKind.Percent, percent };
}
