import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PENDING_FIGURE } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { CostCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/CostCard';
import { type CostCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { FeeKind, SampleLevel } from '~/lib/prop-accounts';

import { calculationNotesText } from './calculationNotes';

function model(overrides: Partial<CostCardModel> = {}): CostCardModel {
    return {
        byAccountSize: [],
        byFirm: [],
        byFirmAttemptCost: [],
        byKind: [],
        disclosures: [],
        discountsByFirm: [],
        discountsNote: null,
        perPlan: [],
        ...overrides,
    };
}

describe('CostCard', () => {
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

    function rowsOf(): string[][] {
        return [...container.querySelectorAll('tr')].map((tableRow) =>
            [...tableRow.querySelectorAll('th, td')].map(
                (cell) => cell.textContent,
            ),
        );
    }

    function render(value: CostCardModel) {
        act(() => {
            root.render(<CostCard model={value} replacement={{ rows: [] }} />);
        });
    }

    it('says how many fee rows the discount table left out, even with no discount to show', () => {
        render(
            model({
                discountsNote:
                    '2 fees of accounts without a plan are not in this table.',
            }),
        );
        expect(calculationNotesText(container)).toContain(
            '2 fees of accounts without a plan are not in this table.',
        );
    });

    it('shows each plan cost per attempt and attempts, with the rest behind the columns button', () => {
        render(
            model({
                perPlan: [
                    {
                        acquisitionSpend: '$530.00',
                        attempts: '4',
                        attemptsSampleLevel: SampleLevel.Low,
                        costPerAttempt: '$132.50',
                        costPerFunded: 'n/a',
                        fundedAccounts: '0',
                        fundedSampleLevel: null,
                        impliedAttempts: '3.53',
                        key: 'plan-a',
                        modeled: PENDING_FIGURE,
                        modeledUnavailableReason: null,
                        pendingEvalAccounts: '0',
                        pendingSpend: '$0.00',
                        plan: 'Alpha Prop $50K',
                        realizedMinusModeled: 'n/a',
                        sortValues: {
                            acquisitionSpend: 53_000,
                            attempts: 4,
                            costPerAttempt: 13_250,
                            costPerFunded: null,
                            fundedAccounts: 0,
                            impliedAttempts: 3.53,
                            modeled: null,
                            pendingEvalAccounts: 0,
                            pendingSpend: 0,
                            realizedMinusModeled: null,
                        },
                    },
                ],
            }),
        );
        const [head, row] = rowsOf();
        expect(head).toEqual([
            'Plan',
            'Expected',
            'Attempts passed or lost',
            'Cost per attempt',
        ]);
        expect(row?.slice(2)).toEqual(['4', '$132.50']);
        expect(container.textContent).not.toContain('Few results');
    });

    it('shows the spend per type as figures, the largest first, and leaves out the sizes while there is only one', () => {
        render(
            model({
                byAccountSize: [
                    {
                        accountSize: '$50K',
                        attempts: '4',
                        attemptsSampleLevel: null,
                        costPerAttempt: '$133',
                        key: '50000',
                        sortValues: {
                            accountSize: 50_000,
                            attempts: 4,
                            costPerAttempt: 13_250,
                            spend: 53_000,
                        },
                        spend: '$530',
                    },
                ],
                byKind: [
                    {
                        amount: '$30',
                        key: FeeKind.Reset,
                        kind: 'Reset',
                        sortValues: { amount: 3000 },
                    },
                    {
                        amount: '$500',
                        key: FeeKind.EvalPurchase,
                        kind: 'Eval bought',
                        sortValues: { amount: 50_000 },
                    },
                ],
            }),
        );
        expect(
            [...container.querySelectorAll('dt')].map(
                (label) => label.textContent,
            ),
        ).toEqual(['Eval bought', 'Reset']);
        expect(container.textContent).not.toContain('Account size');
    });

    it('says once what the calculations assume until an account has been replaced', () => {
        render(model());
        expect(calculationNotesText(container)).toContain(
            'calculations assume that you buy again the same day',
        );
    });

    it('prints every disclosure, including the throughput versus decided attempts line', () => {
        render(
            model({
                disclosures: [
                    'Attempt throughput counts started attempts; cost per attempt counts decided attempts only.',
                ],
            }),
        );
        expect(calculationNotesText(container)).toContain(
            'Attempt throughput counts started attempts; cost per attempt counts decided attempts only.',
        );
    });
});
