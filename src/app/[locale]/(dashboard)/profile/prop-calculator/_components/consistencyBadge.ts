import { type Plan } from '~/lib/prop-calculator';
import { planConsistencyLabels } from '~/lib/prop-calculator/describe';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { stagedLabel } from './stagedLabel';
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
    return stagedLabel({ t }, evalLabel, fundedLabel);
}
