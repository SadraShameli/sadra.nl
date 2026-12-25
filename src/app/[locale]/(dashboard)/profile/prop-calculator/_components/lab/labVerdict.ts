import { type LabResult } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useLabSimulation';

export type LabFigures = Pick<
    LabResult,
    'expectedMonthlyNet' | 'pAtLeastFundedSurvival' | 'trials'
>;

export interface LabVerdict<Scenario> {
    readonly doesOutearnAll: boolean;
    readonly isMostlyFunded: boolean;
    readonly result: LabFigures;
    readonly scenario: Scenario;
}

interface ScoredScenario<Scenario> {
    readonly result: LabFigures;
    readonly scenario: Scenario;
}

const FUNDED_SURVIVAL_BAR = 0.5;

export function labVerdictOf<Scenario extends { readonly id: string }>(
    scenarios: readonly Scenario[],
    results: ReadonlyMap<string, LabFigures>,
): LabVerdict<Scenario> | null {
    const scored: ScoredScenario<Scenario>[] = [];
    for (const scenario of scenarios) {
        const result = results.get(scenario.id);
        if (result !== undefined) scored.push({ result, scenario });
    }
    const top = highestNet(scored);
    if (top === null) return null;
    const topFunded = highestNet(scored.filter(isMostlyFunded));
    const chosen = topFunded ?? top;
    return {
        doesOutearnAll: chosen === top,
        isMostlyFunded: topFunded !== null,
        ...chosen,
    };
}

function highestNet<Scenario>(
    scored: readonly ScoredScenario<Scenario>[],
): null | ScoredScenario<Scenario> {
    let best: null | ScoredScenario<Scenario> = null;
    for (const candidate of scored) {
        if (
            best === null ||
            candidate.result.expectedMonthlyNet > best.result.expectedMonthlyNet
        ) {
            best = candidate;
        }
    }
    return best;
}

function isMostlyFunded({ result }: ScoredScenario<unknown>): boolean {
    return result.pAtLeastFundedSurvival.kHalf >= FUNDED_SURVIVAL_BAR;
}
