import { type Plan } from '~/lib/prop-calculator';
import { planConsistencyLabels } from '~/lib/prop-calculator/describe';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type ToolsText } from './ToolsText';

export function describeConsistencyBadge(
    { t }: ToolsText,
    engineText: EngineText,
    plan: Plan,
): null | string {
    const { eval: evalLabel, funded: fundedLabel } = planConsistencyLabels(
        engineText,
        plan,
    );
    if (evalLabel === fundedLabel) return evalLabel;
    const parts = [
        ...(evalLabel === null
            ? []
            : [t('planStats.consistencyEval', { label: evalLabel })]),
        ...(fundedLabel === null
            ? []
            : [t('planStats.consistencyFunded', { label: fundedLabel })]),
    ];
    return parts.join(' · ');
}
