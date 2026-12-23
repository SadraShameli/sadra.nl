import { type Plan } from '~/lib/prop-calculator';
import { planConsistencyLabels } from '~/lib/prop-calculator/describe';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export function describeConsistencyBadge(
    engineText: EngineText,
    plan: Plan,
): null | string {
    const { eval: evalLabel, funded: fundedLabel } = planConsistencyLabels(
        engineText,
        plan,
    );
    if (evalLabel === fundedLabel) return evalLabel;
    const parts = [
        ...(evalLabel === null ? [] : [`Eval ${evalLabel}`]),
        ...(fundedLabel === null ? [] : [`Funded ${fundedLabel}`]),
    ];
    return parts.join(' · ');
}
