import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type ValueChainStepKind } from '~/lib/prop-calculator/advisor/value';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export function stepAssumptionsHeading(
    { t }: ToolPagesText,
    engineText: EngineText,
    kind: ValueChainStepKind,
): string {
    return t('valueChain.assumptions', {
        step: engineText.t(`advisor.value.step.${kind}`),
    });
}
