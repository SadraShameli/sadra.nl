import { type RuleSource } from '~/lib/prop-calculator/advisor';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export function ruleSourceListText(
    engineText: EngineText,
    sources: readonly RuleSource[],
): string {
    return engineText.format.conjunctionList(
        sources.map((source) =>
            engineText.t(`advisor.rulebook.ruleSource.${source}`),
        ),
    );
}
