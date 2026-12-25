import { describe, expect, it } from 'vitest';

import {
    isScenarioOf,
    queryOfToolScenario,
    scenarioQueryOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/scenarioTool';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';

describe('the tool of a saved scenario', () => {
    it('keeps a scenario of a tool with its own fields away from the others', () => {
        const params = scenarioQueryOf('ppb=51000', ToolId.PayoutPlanner);
        expect(isScenarioOf({ params }, ToolId.PayoutPlanner)).toBe(true);
        expect(isScenarioOf({ params }, ToolId.PositionSize)).toBe(false);
        expect(isScenarioOf({ params }, null)).toBe(false);
        expect(queryOfToolScenario({ params })).toBe('ppb=51000');
    });

    it('treats every scenario saved before as one of the shared inputs', () => {
        expect(isScenarioOf({ params: 'firm=apex&wr=0.4' }, null)).toBe(true);
        expect(scenarioQueryOf('firm=apex', null)).toBe('firm=apex');
    });
});
