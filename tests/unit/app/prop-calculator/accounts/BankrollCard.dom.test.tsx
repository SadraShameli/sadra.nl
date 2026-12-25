import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BankrollCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/BankrollCard';
import {
    type BankrollCardModel,
    BankrollLossRiskKind,
    scaleModelAtBudget,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { Locale } from '~/lib/i18n/Locale';
import { ScaleAtMultipleKind } from '~/lib/prop-accounts/bankroll';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';

import { OVERVIEW_TEXT } from '../../../../stubs/overviewText';
import { withMessages } from '../../../../stubs/withMessages';
import { typeInto } from '../../../components/formDialog';
import { infoText } from '../infoPopover';

const SCALE_INPUTS: BankrollCardModel['scaleInputs'] = {
    capacityFillCents: 30_000,
    cohortMultiple: { interval: { lower: 1.5, upper: 2.5 }, n: 4, value: 2 },
    planLimitCents: null,
    sampleThresholds: DEFAULT_RULEBOOK.samples,
};

function model(overrides: Partial<BankrollCardModel> = {}): BankrollCardModel {
    return {
        available: '$130.00',
        deposits: '$100.00',
        grownFromText: 'You put in $100.00.',
        lossRisk: {
            attemptPays: '16.7% (n = 6)',
            attemptsAtBankroll: '6 attempts',
            batchLoss: '35.2% (SE 1.1%)',
            kind: BankrollLossRiskKind.Ready,
            minimumBudget: '$1,200.00',
            minimumBudgetNote: null,
            noPayout: '33.5%',
            sampleNote:
                'Measured from 6 attempts decided within 14.0 days of funding (measured).',
        },
        moneyWeightedReturn: '12.0%',
        reinvestedPayouts: '$30.00',
        scale: scaleModelAtBudget(OVERVIEW_TEXT, SCALE_INPUTS, null),
        scaleInputs: SCALE_INPUTS,
        undatedPaidPayoutsCaveat: null,
        withdrawals: '$0.00',
        ...overrides,
    };
}

describe('BankrollCard', () => {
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

    function render(value: BankrollCardModel) {
        act(() => {
            root.render(<BankrollCard model={value} />);
        });
    }

    function typeBudget(text: string) {
        const input = container.querySelector<HTMLInputElement>(
            'input[aria-label="Budget per month ($)"]',
        );
        if (input === null) throw new Error('no candidate budget field');
        act(() => {
            const descriptor = Object.getOwnPropertyDescriptor(
                HTMLInputElement.prototype,
                'value',
            );
            descriptor?.set?.call(input, text);
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    function isOutcomeHidden(): boolean {
        return container.querySelector(':scope .invisible') !== null;
    }

    it('shows the realized loss risk with its sample note', () => {
        render(model());
        const text = container.textContent;
        expect(text).toContain('Attempts that paid out');
        expect(text).toContain('Chance of a loss with 6 attempts');
        expect(text).toContain('16.7% (n = 6)');
        expect(text).toContain('35.2% (SE 1.1%)');
        expect(text).toContain('33.5%');
        expect(text).toContain('$1,200.00');
        expect(infoText(container, 'Bankroll')).toContain(
            'Measured from 6 attempts decided within 14.0 days of funding (measured).',
        );
    });

    it('shows why the realized minimum budget is missing', () => {
        render(
            model({
                lossRisk: {
                    attemptPays: '0.0% (n = 4)',
                    attemptsAtBankroll: null,
                    batchLoss: 'n/a',
                    kind: BankrollLossRiskKind.Ready,
                    minimumBudget: 'n/a',
                    minimumBudgetNote:
                        'No budget can be given: the expected net result is not positive.',
                    noPayout: 'n/a',
                    sampleNote: 'Measured from 4 attempts.',
                },
            }),
        );
        expect(container.textContent).toContain(
            'No budget can be given: the expected net result is not positive.',
        );
    });

    it('says why the realized loss risk is unavailable', () => {
        render(
            model({
                lossRisk: {
                    kind: BankrollLossRiskKind.Unavailable,
                    reason: 'Add your fees to see the chance of a loss.',
                },
            }),
        );
        expect(container.textContent).toContain(
            'Add your fees to see the chance of a loss.',
        );
    });

    it('states injected capital once and shows the reinvested payouts', () => {
        render(model());
        const labels = [...container.querySelectorAll('dt')].map(
            (label) => label.textContent,
        );
        expect(labels.filter((label) => label === 'Put in')).toHaveLength(1);
        expect(labels).toContain('Payouts used again');
        expect(container.textContent).toContain('You put in $100.00.');
    });

    it('recomputes the scale line from a candidate monthly budget typed on the card', () => {
        render(model());
        expect(container.textContent).toContain('expected once:');
        typeBudget('200');
        expect(container.textContent).toContain('expected per month:');
        expect(container.textContent).toContain('the budget you entered');
        expect(container.textContent).toContain('$400');
    });

    it('caps a candidate budget above the capacity fill and says so', () => {
        render(model());
        typeBudget('500');
        expect(container.textContent).toContain(
            'You cannot trade more accounts than $300 buys, so that amount is used.',
        );
    });

    it('hides the outcome while the typed budget is not an amount, and shows it again after', () => {
        render(model());
        expect(isOutcomeHidden()).toBe(false);
        typeBudget('-5');
        expect(isOutcomeHidden()).toBe(true);
        typeBudget('200');
        expect(isOutcomeHidden()).toBe(false);
    });

    it.each([
        { isShown: false, n: 4 },
        { isShown: true, n: 5 },
    ])(
        'says the return counts ended accounts, with a range only from five of them ($n)',
        ({ isShown, n }) => {
            const inputs = {
                ...SCALE_INPUTS,
                cohortMultiple: {
                    interval: { lower: 1.5, upper: 2.5 },
                    n,
                    value: 2,
                },
            };
            render(
                model({
                    scale: scaleModelAtBudget(OVERVIEW_TEXT, inputs, null),
                    scaleInputs: inputs,
                }),
            );
            expect(container.textContent).toContain(
                'With the accounts that ended you got back 2× what you spent on them',
            );
            expect(container.textContent).toContain(
                `from ${String(n)} accounts`,
            );
            expect(
                container.textContent.includes('between 1.5× and 2.5×'),
            ).toBe(isShown);
        },
    );

    it('returns to the fill basis when the candidate budget is cleared', () => {
        render(model());
        typeBudget('200');
        typeBudget('');
        expect(container.textContent).toContain('expected once:');
    });

    it('lets a candidate budget stand in when no capacity is set but an account has ended', () => {
        const inputs = { ...SCALE_INPUTS, capacityFillCents: null };
        render(
            model({
                scale: scaleModelAtBudget(OVERVIEW_TEXT, inputs, null),
                scaleInputs: inputs,
            }),
        );
        expect(container.textContent).toContain(
            'Fill in your rulebook how many accounts you can trade a day.',
        );
        typeBudget('200');
        expect(container.textContent).toContain('expected per month:');
        expect(container.textContent).toContain('$400');
    });

    it('offers no candidate field while no account has ended', () => {
        render(
            model({
                scale: {
                    kind: ScaleAtMultipleKind.Unavailable,
                    reason: 'No account has ended yet.',
                },
                scaleInputs: { ...SCALE_INPUTS, cohortMultiple: null },
            }),
        );
        expect(
            container.querySelector('input[aria-label="Budget per month ($)"]'),
        ).toBeNull();
        expect(container.textContent).toContain('No account has ended yet');
    });

    function budgetField(): HTMLInputElement {
        const input = container.querySelector<HTMLInputElement>(
            '#prop-overview-candidate-budget',
        );
        if (input === null) throw new Error('no candidate budget field');
        return input;
    }

    it.each([
        ['1.500', '$\u{A0}1.500'],
        ['1500,50', '$\u{A0}1.500,50'],
        ['1500.50', '$\u{A0}1.500,50'],
    ])('scales a Dutch candidate budget of %s', (typed, amount) => {
        const scaleInputs = { ...SCALE_INPUTS, capacityFillCents: 1_000_000 };
        const roomyModel = model({ scaleInputs });
        act(() => {
            root.render(
                withMessages(Locale.Dutch, <BankrollCard model={roomyModel} />),
            );
        });
        typeInto(budgetField(), typed);
        expect(container.textContent).toContain(amount);
        expect(budgetField().getAttribute('aria-invalid')).toBeNull();
    });

    it.each([
        [Locale.Dutch, '1,2,3', 'Vul een bedrag boven $\u{A0}0 in.'],
        [Locale.English, '1.555', 'Enter an amount above $0.'],
    ])('marks an unreadable budget in %s', (locale, typed, message) => {
        act(() => {
            root.render(withMessages(locale, <BankrollCard model={model()} />));
        });
        typeInto(budgetField(), typed);
        expect(budgetField().getAttribute('aria-invalid')).toBe('true');
        const errorId = budgetField().getAttribute('aria-describedby') ?? '';
        expect(
            container.querySelector(`#${CSS.escape(errorId)}`)?.textContent,
        ).toBe(message);
    });
});
