import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AssumptionsList } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AssumptionsList';
import { AccountRules } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/AccountRules';
import {
    LiveRulesCardKind,
    type LiveRulesCardView,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/detailState';
import { AccountStage } from '~/lib/prop-accounts';
import {
    contracts,
    DrawdownKind,
    findFirm,
    FirmId,
    fraction,
    NO_PLAN_OPT_INS,
    type Plan,
} from '~/lib/prop-calculator';
import { AssumptionBias, AssumptionKind } from '~/lib/prop-calculator/advisor';
import { firmDataProvenance } from '~/lib/prop-calculator/describe';

import { ENGINE_TEXT } from '../../../../stubs/engineText';

const LIVE: LiveRulesCardView = {
    contractLimit: { micros: contracts(100), minis: contracts(10) },
    cushionPercent: fraction(0.1),
    dailyLossLimit: null,
    drawdown: { amount: 3000, kind: DrawdownKind.EodTrailing },
    isApproximation: false,
    kind: LiveRulesCardKind.Modeled,
    minPayoutRequest: 500,
    payoutShares: [0.9],
    requiresLockForWithdrawal: true,
};

function assumption(bias: AssumptionBias, text: string) {
    return { bias, kind: AssumptionKind.SizingRule, text };
}

function planOf(firmId: FirmId): Plan {
    const [plan] = findFirm(firmId)?.plans ?? [];
    if (plan === undefined) throw new Error(`no plan of ${firmId}`);
    return plan;
}

describe('the rules of an account', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(properties: Partial<ComponentProps<typeof AccountRules>>) {
        act(() => {
            root.render(
                <AccountRules
                    alias={null}
                    consistency={null}
                    liveRules={null}
                    optIns={NO_PLAN_OPT_INS}
                    plan={planOf(FirmId.TopStep)}
                    stage={AccountStage.Funded}
                    {...properties}
                />,
            );
        });
    }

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

    it('says which rules count now and keeps the other stage beside them', () => {
        render({});
        const headings = [...container.querySelectorAll('h3')].map(
            ({ textContent }) => textContent,
        );
        expect(headings).toEqual(['Eval', 'Funded, counts now']);
    });

    it('lists every live rule the firm has, with the drawdown in words', () => {
        render({ liveRules: LIVE, stage: AccountStage.Live });
        const text = container.textContent;
        for (const rule of [
            '$3,000 moves up at the end of the day',
            '10% of the cushion',
            '90%',
            '$500',
            '10 minis / 100 micros',
        ]) {
            expect(text).toContain(rule);
        }
        expect(text).not.toContain('eod-trailing');
    });

    it('says so when the live rules are not known or wait for a balance', () => {
        render({
            liveRules: { kind: LiveRulesCardKind.NotModeled },
            stage: AccountStage.Live,
        });
        expect(container.textContent).toContain(
            'The live rules of this plan are not known.',
        );
        render({
            liveRules: { kind: LiveRulesCardKind.Pending },
            stage: AccountStage.Live,
        });
        expect(container.textContent).toContain(
            'Enter a live balance to see the live rules.',
        );
    });

    it('names the day the rules were checked and the open questions of this firm only', () => {
        render({});
        const { openItems } = firmDataProvenance(FirmId.TopStep);
        expect(container.textContent).toContain('Checked with the firm on');
        expect(openItems.length).toBeGreaterThan(0);
        const trigger = [...container.querySelectorAll('button')].find(
            ({ textContent }) => textContent.includes('not certain'),
        );
        act(() => {
            trigger?.click();
        });
        for (const item of openItems) {
            expect(container.textContent).toContain(
                ENGINE_TEXT.t(`describe.firmOpenItem.${item}`),
            );
        }
    });
});

describe('what the advice rests on', () => {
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
        container.remove();
        vi.unstubAllGlobals();
    });

    it('says in which direction an assumption moves the figures', () => {
        act(() => {
            root.render(
                <AssumptionsList
                    assumptions={[
                        assumption(AssumptionBias.Optimistic, 'No fees.'),
                        assumption(AssumptionBias.Conservative, 'One trade.'),
                        assumption(AssumptionBias.Neutral, 'Your plan.'),
                    ]}
                />,
            );
        });
        expect(
            [...container.querySelectorAll('li')].map(
                ({ textContent }) => textContent,
            ),
        ).toEqual([
            'No fees. This makes the figures a bit too high.',
            'One trade. This makes the figures a bit too low.',
            'Your plan.',
        ]);
    });

    it('warns when the rules of the firm are not checked, also without another assumption', () => {
        act(() => {
            root.render(
                <AssumptionsList assumptions={[]} isFirmDataUnverified />,
            );
        });
        expect(container.textContent).toBe(
            'The rules of this firm have not been checked yet.',
        );
    });
});
