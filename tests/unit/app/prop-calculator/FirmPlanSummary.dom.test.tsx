import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { FirmPlanSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmPlanSummary';
import { readablePlanName } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/readablePlanName';
import { ALL_FIRMS } from '~/lib/prop-calculator';

import { TOOL_PAGES_TEXT } from '../../../stubs/toolPagesText';

describe('FirmPlanSummary (27, 151)', () => {
    it.each(ALL_FIRMS)(
        'explains $displayName with the rules of the plan and a link to all of them, without research notes',
        (firm) => {
            const plan = firm.plans[0];
            if (!plan) throw new Error('firm without plans');
            const shown = document.createElement('div');
            shown.innerHTML = renderToStaticMarkup(
                <FirmPlanSummary firm={firm} plan={plan} />,
            );
            expect(shown.textContent).toContain(
                readablePlanName(TOOL_PAGES_TEXT, plan),
            );
            expect(shown.textContent).not.toMatch(/\b(?:DD|DLL)\b/u);
            expect(shown.textContent).toContain('Your share of payouts');
            expect(shown.textContent).toContain('First payout: ');
            for (const note of firm.notes) {
                expect(shown.textContent).not.toContain(note);
            }
            const link = shown.querySelector('a');
            expect(link?.textContent).toBe(`All rules of ${firm.displayName}`);
            expect(link?.getAttribute('href')).toBe(
                `/profile/prop-calculator/rules?rfirm=${firm.id}`,
            );
        },
    );
});
