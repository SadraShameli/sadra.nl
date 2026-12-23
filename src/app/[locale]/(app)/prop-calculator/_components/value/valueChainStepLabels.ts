import { type ValueChainStepKind } from '~/lib/prop-calculator/advisor/value';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export function stepAssumptionsHeading(
    engineText: EngineText,
    kind: ValueChainStepKind,
): string {
    return `${engineText.t(`advisor.value.step.${kind}`)} assumptions`;
}
