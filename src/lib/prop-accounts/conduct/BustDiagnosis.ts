import {
    type AccountsMessage,
    accountsMessage,
    BustCause,
    CentsDisplay,
    centsPart,
    datePart,
    type RuleViolationKind,
    type UsdCents,
} from '~/lib/prop-accounts/core';

export enum BustDiagnosisKind {
    Structural = 'structural',
    Unknown = 'unknown',
    WithinPlan = 'within-plan',
}

export enum BustEvidenceKind {
    BustCause = 'bust-cause',
    DecisionsFollowed = 'decisions-followed',
    RiskAboveAccepted = 'risk-above-accepted',
    Violation = 'violation',
}

export interface BustDiagnosis {
    readonly evidence: readonly BustEvidenceItem[];
    readonly kind: BustDiagnosisKind;
}

export interface BustDiagnosisDecision {
    readonly acceptedRiskCents: UsdCents;
    readonly actualRiskCents: null | UsdCents;
}

export interface BustDiagnosisInput {
    readonly bustCause: BustCause;
    readonly decisions: readonly BustDiagnosisDecision[];
    readonly violations: readonly BustDiagnosisViolation[];
}

export interface BustDiagnosisViolation {
    readonly kind: RuleViolationKind;
    readonly occurredOn: string;
}

export interface BustEvidenceItem {
    readonly detail: AccountsMessage;
    readonly kind: BustEvidenceKind;
}

const STRUCTURAL_BUST_CAUSES: ReadonlySet<BustCause> = new Set([
    BustCause.ConsistencyBreach,
    BustCause.DailyLossLimit,
    BustCause.FirmRuleViolation,
    BustCause.Inactivity,
]);

export function bustDiagnosisOf(input: BustDiagnosisInput): BustDiagnosis {
    const evidence: BustEvidenceItem[] = [];
    if (STRUCTURAL_BUST_CAUSES.has(input.bustCause)) {
        evidence.push({
            detail: accountsMessage('bustEvidence.ruleBreach', {
                cause: accountsMessage(`bustCause.${input.bustCause}`),
            }),
            kind: BustEvidenceKind.BustCause,
        });
    }
    for (const violation of input.violations) {
        evidence.push({
            detail: accountsMessage('bustEvidence.violation', {
                date: datePart(violation.occurredOn),
                violation: accountsMessage(
                    `ruleViolationKind.${violation.kind}`,
                ),
            }),
            kind: BustEvidenceKind.Violation,
        });
    }
    for (const decision of input.decisions) {
        if (isActualRiskAboveAccepted(decision)) {
            evidence.push({
                detail: accountsMessage('bustEvidence.riskAboveAccepted', {
                    accepted: centsPart(
                        decision.acceptedRiskCents,
                        CentsDisplay.Always,
                    ),
                    actual: centsPart(
                        decision.actualRiskCents,
                        CentsDisplay.Always,
                    ),
                }),
                kind: BustEvidenceKind.RiskAboveAccepted,
            });
        }
    }
    if (evidence.length > 0) {
        return { evidence, kind: BustDiagnosisKind.Structural };
    }
    const isDecisionsFollowed = input.decisions.every(
        (decision) => !isActualRiskAboveAccepted(decision),
    );
    const isWithinPlan =
        input.decisions.length > 0 &&
        input.bustCause === BustCause.MaxDrawdown &&
        isDecisionsFollowed;
    if (!isWithinPlan) return { evidence: [], kind: BustDiagnosisKind.Unknown };
    return {
        evidence: [
            {
                detail: accountsMessage('bustEvidence.decisionsFollowed', {
                    count: input.decisions.length,
                }),
                kind: BustEvidenceKind.DecisionsFollowed,
            },
        ],
        kind: BustDiagnosisKind.WithinPlan,
    };
}

export function isActualRiskAboveAccepted(
    decision: BustDiagnosisDecision,
): decision is BustDiagnosisDecision & { readonly actualRiskCents: UsdCents } {
    return (
        decision.actualRiskCents !== null &&
        decision.actualRiskCents > decision.acceptedRiskCents
    );
}
