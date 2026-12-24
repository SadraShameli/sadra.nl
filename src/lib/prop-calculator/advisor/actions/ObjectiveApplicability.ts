import { SizingObjective } from '~/lib/prop-calculator/advisor/SizingObjective';

export enum ObjectiveApplicabilityVerdict {
    Applicable = 'applicable',
    NotApplicable = 'not-applicable',
}

export enum RankingSurface {
    Advice = 'advice',
    Compare = 'compare',
    CopySplit = 'copy-split',
    DocumentedRules = 'documented-rules',
    Dp = 'dp',
    FundedRiskSweep = 'funded-risk-sweep',
    Ladder = 'ladder',
    NextSlot = 'next-slot',
    RiskTable = 'risk-table',
}

export interface ObjectiveApplicabilityResult {
    readonly effectiveObjective: SizingObjective;
    readonly verdict: ObjectiveApplicabilityVerdict;
}

const RUIN_FIRST_SURFACES: ReadonlySet<RankingSurface> = new Set([
    RankingSurface.Compare,
    RankingSurface.NextSlot,
]);

export function objectiveApplicability(
    objective: SizingObjective,
    surface: RankingSurface,
): ObjectiveApplicabilityResult {
    if (
        objective !== SizingObjective.RuinFirst ||
        RUIN_FIRST_SURFACES.has(surface)
    ) {
        return {
            effectiveObjective: objective,
            verdict: ObjectiveApplicabilityVerdict.Applicable,
        };
    }
    return {
        effectiveObjective: SizingObjective.MonthlyNet,
        verdict: ObjectiveApplicabilityVerdict.NotApplicable,
    };
}
