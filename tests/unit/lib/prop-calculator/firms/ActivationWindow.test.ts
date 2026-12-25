import { describe, expect, it } from 'vitest';

import {
    type ActivationWindow,
    ActivationWindowKind,
    E8FuturesVariant,
    FirmId,
    KEPT_PASS,
    type Plan,
} from '~/lib/prop-calculator/core';
import { serializePlanRules } from '~/lib/prop-calculator/describe/PlanRulesSerialization';
import { ALL_FIRMS, findFirm } from '~/lib/prop-calculator/firms';

const WINDOWS: ReadonlyMap<FirmId, ActivationWindow> = new Map([
    [FirmId.AlphaFutures, { days: 30, kind: ActivationWindowKind.Closes }],
    [FirmId.Apex, { days: 7, kind: ActivationWindowKind.Closes }],
    [FirmId.FundedNext, KEPT_PASS],
    [FirmId.TopStep, KEPT_PASS],
    [FirmId.Tpt, { days: 19, kind: ActivationWindowKind.AtLeast }],
    [FirmId.Tradeify, KEPT_PASS],
]);

function writtenWindowOf(plan: Plan): ActivationWindow | null {
    if (plan.isInstantFunded) return null;
    if (
        plan.id.firm === FirmId.E8Futures &&
        plan.id.variant === E8FuturesVariant.Signature
    ) {
        return KEPT_PASS;
    }
    return WINDOWS.get(plan.id.firm) ?? null;
}

describe('the activation window of each plan', () => {
    it.each(ALL_FIRMS.map((firm) => firm.id))(
        'is the one its firm writes, else none, and none without an evaluation: %s',
        (firmId) => {
            const plans = findFirm(firmId)?.plans ?? [];
            for (const plan of plans) {
                expect(plan.activationWindow).toEqual(writtenWindowOf(plan));
            }
        },
    );

    it('leaves the rules fingerprint of a plan whose window never closes alone, so its stored advice stays current', () => {
        const plans = ALL_FIRMS.flatMap((firm) => firm.plans);
        for (const plan of plans) {
            expect(serializePlanRules(plan).includes('activationWindow')).toBe(
                plan.activationWindow?.kind === ActivationWindowKind.Closes,
            );
        }
    });

    it.each([0, 2.5, NaN])('refuses a window of %s days', (days) => {
        const plan = findFirm(FirmId.Apex)?.plans[0];

        expect(() =>
            plan?.withOverrides({
                activationWindow: { days, kind: ActivationWindowKind.Closes },
            }),
        ).toThrow(/activationWindow must be a positive integer/);
    });

    it.each([
        [FirmId.Apex, 'pa-activation-process-deadline-explained'],
        [FirmId.AlphaFutures, '9820801-activating-your-qualified-account'],
        [
            FirmId.E8Futures,
            'helpfutures.e8markets.com/en/articles/5515039-how-many-accounts-can-i-apply-for-at-once',
        ],
        [FirmId.FundedNext, '17225772-i-just-passed-my-challenge-account'],
        [FirmId.TopStep, '8284121-trading-combine-subscriptions'],
        [FirmId.Tpt, '15172695563933-Rules-for-Multiple-Accounts'],
        [
            FirmId.Tradeify,
            'You can keep a passed eval for later, but it is not known for how long.',
        ],
    ])('%s cites its page', (firmId, page) => {
        expect(findFirm(firmId)?.notes.join(' ')).toContain(page);
    });
});
