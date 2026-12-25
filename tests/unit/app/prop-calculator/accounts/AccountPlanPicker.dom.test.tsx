import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    type AccountPlanDraft,
    AccountPlanIntent,
    type AccountPlanSelection,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountPlanOptions';
import { AccountPlanPicker } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountPlanPicker';
import { planChoicesOf, PlanLossLimit, planNameOf } from '~/lib/prop-accounts';
import {
    ALL_FIRMS,
    findFirm,
    FirmId,
    type Plan,
    PlanAvailability,
    serializePlanId,
    type TradingFirm,
} from '~/lib/prop-calculator';

interface FirmPlan {
    readonly firm: TradingFirm;
    readonly plan: Plan;
}

function findFirmPlan(isMatch: (plan: Plan) => boolean): FirmPlan {
    for (const firm of ALL_FIRMS) {
        const plan = firm.plans.find((candidate) => isMatch(candidate));
        if (plan !== undefined) return { firm, plan };
    }
    throw new Error('no plan matches the predicate');
}

const DISCONTINUED = findFirmPlan(
    (plan) => plan.availability === PlanAvailability.Discontinued,
);
const PURCHASABLE_SIBLING = (() => {
    const plan = DISCONTINUED.firm.plans.find(
        (candidate) => candidate.availability === PlanAvailability.Purchasable,
    );
    if (plan === undefined) {
        throw new Error('the discontinued plan firm has no purchasable plan');
    }
    return plan;
})();

function chooseSelectValue(scope: ParentNode, value: string) {
    const select = [...scope.querySelectorAll('select')].find((candidate) =>
        [...candidate.options].some((option) => option.value === value),
    );
    if (select === undefined) throw new Error(`no select offering ${value}`);
    act(() => {
        Object.getOwnPropertyDescriptor(
            HTMLSelectElement.prototype,
            'value',
        )?.set?.call(select, value);
        select.dispatchEvent(new Event('change', { bubbles: true }));
    });
}

function optionValues(container: HTMLElement): string[] {
    return [...container.querySelectorAll('option')].map(
        (option) => option.value,
    );
}

function selectionOf(plan: Plan, firm: TradingFirm): AccountPlanSelection {
    return {
        accountSize: plan.id.accountSize,
        firmId: firm.id,
        optIns: {
            takesFundedReset: false,
            takesOneTimeEarlyWithdrawal: false,
        },
        planSerial: serializePlanId(plan.id),
    };
}

describe('AccountPlanPicker', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function render(
        intent: AccountPlanIntent | undefined,
        value: AccountPlanSelection,
    ) {
        act(() => {
            root.render(
                <form>
                    <AccountPlanPicker
                        errors={{}}
                        intent={intent}
                        onChange={vi.fn()}
                        value={value}
                    />
                </form>,
            );
        });
    }

    it('leaves a discontinued plan out of the plan select for a new purchase (PT-71e)', () => {
        render(
            AccountPlanIntent.NewPurchase,
            selectionOf(PURCHASABLE_SIBLING, DISCONTINUED.firm),
        );
        expect(optionValues(container)).not.toContain(
            planNameOf(DISCONTINUED.plan.label),
        );
    });

    it('still offers and tags a discontinued plan when recording an existing account, the default', () => {
        render(
            AccountPlanIntent.ExistingAccount,
            selectionOf(DISCONTINUED.plan, DISCONTINUED.firm),
        );
        expect(optionValues(container)).toContain(
            planNameOf(DISCONTINUED.plan.label),
        );
        expect(container.textContent).toContain('No longer sold');
    });

    it('offers a discontinued plan with no explicit intent, keeping the existing default', () => {
        render(undefined, selectionOf(DISCONTINUED.plan, DISCONTINUED.firm));
        expect(optionValues(container)).toContain(
            planNameOf(DISCONTINUED.plan.label),
        );
    });

    it('keeps an existing account editable on its own discontinued plan', () => {
        const firm = findFirm(DISCONTINUED.firm.id);
        if (firm === undefined) throw new Error('firm not found');
        render(
            AccountPlanIntent.ExistingAccount,
            selectionOf(DISCONTINUED.plan, firm),
        );
        expect(
            container.textContent.includes(planNameOf(DISCONTINUED.plan.label)),
        ).toBe(true);
    });

    function Picker({ firstValue }: { readonly firstValue: AccountPlanDraft }) {
        const [value, setValue] = useState(firstValue);
        return (
            <form>
                <AccountPlanPicker
                    errors={{ plan: 'Choose a plan.' }}
                    intent={AccountPlanIntent.NewPurchase}
                    onChange={(next) => {
                        chosen.push(next);
                        setValue(next);
                    }}
                    value={value}
                />
            </form>
        );
    }

    const chosen: AccountPlanDraft[] = [];

    it('chooses no size and no plan when the firm changes', () => {
        act(() => {
            root.render(
                <Picker
                    firstValue={selectionOf(
                        PURCHASABLE_SIBLING,
                        DISCONTINUED.firm,
                    )}
                />,
            );
        });
        chooseSelectValue(container, FirmId.TopStep);
        expect(chosen.at(-1)).toMatchObject({
            accountSize: null,
            firmId: FirmId.TopStep,
            planSerial: null,
        });
    });

    it('asks for the path, the kind of payout and the loss limit one by one', () => {
        act(() => {
            root.render(
                <Picker
                    firstValue={{
                        accountSize: 50_000,
                        firmId: FirmId.TopStep,
                        optIns: {
                            takesFundedReset: false,
                            takesOneTimeEarlyWithdrawal: false,
                        },
                        planSerial: null,
                    }}
                />,
            );
        });
        expect(container.textContent).toContain('Choose a plan.');
        chooseSelectValue(container, 'No-fee path');
        expect(chosen.at(-1)?.planSerial).toBeNull();
        expect(container.textContent).toContain('Choose a kind of payout.');
        chooseSelectValue(container, 'Consistency XFA');
        expect(chosen.at(-1)?.planSerial).toBeNull();
        expect(container.textContent).toContain(
            'Choose with or without a daily loss limit.',
        );
        chooseSelectValue(container, PlanLossLimit.With);
        expect(chosen.at(-1)?.planSerial).toBe(
            'topstep-50000-no-fee-consistency-dll',
        );
        chooseSelectValue(container, PlanLossLimit.Without);
        expect(chosen.at(-1)?.planSerial).toBe(
            'topstep-50000-no-fee-consistency',
        );
    });

    it('reaches every plan of every firm with its name, kind of payout and loss limit', () => {
        for (const firm of ALL_FIRMS) {
            const sizes = new Set(
                firm.plans.map((plan) => plan.id.accountSize),
            );
            for (const size of sizes) {
                const plans = firm.plans.filter(
                    (plan) => plan.id.accountSize === size,
                );
                const keys = planChoicesOf(plans).map(
                    ({ lossLimit, name, payoutKind }) =>
                        [name, payoutKind, lossLimit].join('|'),
                );
                expect(new Set(keys).size).toBe(plans.length);
            }
        }
    });
});
