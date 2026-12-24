import { describe, expect, it } from 'vitest';

import { FirmId } from '~/lib/prop-calculator/core';
import { serializePlanRules } from '~/lib/prop-calculator/describe/PlanRulesSerialization';
import { ALL_FIRMS, findFirm } from '~/lib/prop-calculator/firms';

const WINDOWS: ReadonlyMap<FirmId, number> = new Map([
    [FirmId.AlphaFutures, 30],
    [FirmId.Apex, 7],
]);

describe('the activation window of each plan', () => {
    it.each(ALL_FIRMS.map((firm) => firm.id))(
        'is the one its firm writes, else none: %s',
        (firmId) => {
            const plans = findFirm(firmId)?.plans ?? [];
            for (const plan of plans) {
                expect(plan.activationWindowDays).toBe(
                    WINDOWS.get(firmId) ?? null,
                );
            }
        },
    );

    it('leaves the rules fingerprint of a plan without a window alone, so its stored advice stays current', () => {
        const plans = ALL_FIRMS.flatMap((firm) => firm.plans);
        for (const plan of plans) {
            expect(
                serializePlanRules(plan).includes('activationWindowDays'),
            ).toBe(plan.activationWindowDays !== null);
        }
    });

    it.each([0, 2.5, NaN])('refuses a window of %s days', (days) => {
        const plan = findFirm(FirmId.Apex)?.plans[0];

        expect(() =>
            plan?.withOverrides({ activationWindowDays: days }),
        ).toThrow(/activationWindowDays must be a positive integer/);
    });

    it.each([
        [FirmId.Apex, 'pa-activation-process-deadline-explained'],
        [FirmId.AlphaFutures, '9820801-activating-your-qualified-account'],
    ])('%s cites its page', (firmId, page) => {
        expect(findFirm(firmId)?.notes.join(' ')).toContain(page);
    });
});
