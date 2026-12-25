import type * as Recharts from 'recharts';

import { act, cloneElement, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('recharts', async (importOriginal) => {
    const actual = await importOriginal<typeof Recharts>();
    return {
        ...actual,
        ResponsiveContainer: ({ children }: { children: ReactElement }) =>
            cloneElement(children, { height: 200, width: 400 } as never),
    };
});

import { PENDING_FIGURE } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { FundedPayoutsCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/FundedPayoutsCard';
import { type FundedPayoutsCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';

import { infoText } from '../infoPopover';
import { inlineWarningNotes, warningNotes } from './warningNotes';

type Row = FundedPayoutsCardModel['rows'][number];

function model(rows: readonly Row[]): FundedPayoutsCardModel {
    return {
        disclosures: [
            'A funded account still younger than the horizon is listed open and left out of the distribution.',
        ],
        horizonDays: 365,
        payoutCountCap: 10,
        rows,
    };
}

function row(overrides: Partial<Row> = {}): Row {
    return {
        counts: ['0', '4', '0', '0', '0', '0', '0', '0', '0', '0', '0'],
        fundedValueFlag: null,
        isModeledPending: false,
        key: 'plan-a',
        modeledCounts: ['60.0%', '20.0%', '10.0%'],
        modeledFundedValue: '$900.00',
        modeledProbabilities: [0.6, 0.2, 0.1, 0.05, 0.03, 0.02, 0, 0, 0, 0, 0],
        modeledUnavailableReason: null,
        openAccounts: '1',
        plan: 'Alpha Prop $50K',
        realizedFundedValue: '$100.00, n = 4',
        realizedProbabilities: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        sortValues: { modeledFundedValue: 900, realizedFundedValue: 100 },
        ...overrides,
    };
}

describe('FundedPayoutsCard', () => {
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

    function render(value: FundedPayoutsCardModel) {
        act(() => {
            root.render(<FundedPayoutsCard model={value} />);
        });
    }

    async function renderDistributions(value: FundedPayoutsCardModel) {
        vi.stubGlobal('IntersectionObserver', undefined);
        render(value);
        await act(async () => {
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/AccountsPassedDistributionChart');
        });
    }

    it('draws the realized probabilities beside the modeled distribution for each plan', async () => {
        await renderDistributions(model([row()]));
        const text = container.textContent;
        expect(text).toContain('Payouts per funded account, your own');
        expect(text).toContain('Payouts per funded account, expected');
        expect(
            container.querySelectorAll(
                '.app-prop-calculator__accounts-passed-chart',
            ),
        ).toHaveLength(2);
    });

    it('draws only the modeled distribution while no funded account is fully observed', async () => {
        await renderDistributions(model([row({ realizedProbabilities: [] })]));
        expect(
            container.querySelectorAll(
                '.app-prop-calculator__accounts-passed-chart',
            ),
        ).toHaveLength(1);
    });

    it('draws the realized distribution beside a placeholder while the engine has not answered', async () => {
        await renderDistributions(
            model([
                row({
                    modeledFundedValue: PENDING_FIGURE,
                    modeledProbabilities: null,
                }),
            ]),
        );
        expect(
            container.querySelectorAll(
                '.app-prop-calculator__accounts-passed-chart',
            ),
        ).toHaveLength(1);
        expect(
            container.querySelector('[data-slot="skeleton"]'),
        ).not.toBeNull();
    });

    it('shows one line per plan, also while the engine has not answered', () => {
        render(model([row()]));
        expect(container.querySelectorAll(':scope tbody tr')).toHaveLength(1);
        render(
            model([
                row({
                    modeledCounts: null,
                    modeledFundedValue: PENDING_FIGURE,
                    modeledProbabilities: null,
                }),
            ]),
        );
        expect(container.querySelectorAll(':scope tbody tr')).toHaveLength(1);
    });

    it('shows one chart with a choice of plan, and offers no plan without anything to draw', () => {
        render(
            model([
                row({ key: 'a', plan: 'Alpha Prop $50K' }),
                row({
                    key: 'b',
                    modeledCounts: null,
                    modeledFundedValue: 'Not available',
                    modeledProbabilities: null,
                    plan: 'Bravo Prop $50K',
                    realizedProbabilities: [],
                }),
            ]),
        );
        const choice = container.querySelector(':scope [role="combobox"]');
        expect(choice?.textContent).toBe('Alpha Prop $50K');
        expect(container.querySelectorAll('h3')).toHaveLength(1);
    });

    it('says why the expected figures are missing when the engine failed or refused the plan', () => {
        render(
            model([
                row({
                    modeledCounts: null,
                    modeledFundedValue: 'Not available',
                    modeledProbabilities: null,
                    modeledUnavailableReason:
                        'Web workers are not available in this browser.',
                }),
            ]),
        );
        expect(container.textContent).toContain(
            'Web workers are not available in this browser.',
        );
    });

    it('shows how often the own accounts paid out, the accounts that are not old enough and the disclosures', () => {
        render(model([row()]));
        const headers = [...container.querySelectorAll(':scope thead th')].map(
            (header) => header.textContent,
        );
        expect(headers).toEqual([
            'Plan',
            'Expected payouts',
            'Chance of no payout',
            'Your own payouts',
            'Your own accounts',
            'Accounts still too new',
        ]);
        expect(infoText(container, 'Payouts per funded account')).toContain(
            'listed open',
        );
    });

    it('leaves out the own figures while no plan has one', () => {
        render(model([row({ realizedFundedValue: 'n/a' })]));
        expect(container.textContent).not.toContain('Your own payouts');
        expect(infoText(container, 'Payouts per funded account')).toContain(
            'Your own: no funded account is old enough yet.',
        );
    });

    it('starts the funded value flag on its own line under the modeled figure', () => {
        render(
            model([
                row({
                    fundedValueFlag:
                        'The modeled value is above the realized value by more than its spread.',
                }),
            ]),
        );
        const table = container.querySelector('table');
        if (table === null) throw new Error('no funded payouts table');
        expect(warningNotes(table)).toHaveLength(1);
        expect(inlineWarningNotes(table)).toEqual([]);
    });
});
