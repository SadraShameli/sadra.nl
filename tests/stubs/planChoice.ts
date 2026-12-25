import { act } from 'react';

import { type AccountStage, planChoicesOf } from '~/lib/prop-accounts';
import { findFirm, type Plan } from '~/lib/prop-calculator';

export function choosePlan(scope: ParentNode, plan: Plan) {
    const { accountSize, firm } = plan.id;
    chooseField(scope, 'account-firm', firm);
    chooseField(scope, 'account-size', String(accountSize));
    const siblings = (findFirm(firm)?.plans ?? []).filter(
        (sibling) => sibling.id.accountSize === accountSize,
    );
    const choice = planChoicesOf(siblings).find(
        (candidate) => candidate.plan === plan,
    );
    if (choice === undefined) throw new Error(`no choice for ${plan.label}`);
    chooseField(scope, 'account-plan', choice.name);
    if (scope.querySelector('#account-payout-kind') !== null) {
        chooseField(scope, 'account-payout-kind', choice.payoutKind ?? '');
    }
    if (scope.querySelector('#account-loss-limit') !== null) {
        chooseField(scope, 'account-loss-limit', choice.lossLimit ?? '');
    }
}

export function chooseStage(scope: ParentNode, stage: AccountStage) {
    chooseField(scope, 'stage', stage);
}

function chooseField(scope: ParentNode, id: string, value: string) {
    const select = [...scope.querySelectorAll('select')].find(
        (candidate) =>
            candidate
                .closest('[data-slot="field"]')
                ?.querySelector(
                    `[id="${CSS.escape(id)}"], [id$="-${CSS.escape(id)}"]`,
                ) != null,
    );
    if (select === undefined) throw new Error(`no field ${id}`);
    act(() => {
        Object.getOwnPropertyDescriptor(
            HTMLSelectElement.prototype,
            'value',
        )?.set?.call(select, value);
        select.dispatchEvent(new Event('change', { bubbles: true }));
    });
}
