import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AttemptEconomicsCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/AttemptEconomicsCard';
import { type AttemptEconomicsCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';

import { infoText } from '../infoPopover';
import { calculationNotesText } from './calculationNotes';

type Row = AttemptEconomicsCardModel['rows'][number];

function row(overrides: Partial<Row> = {}): Row {
    return {
        attemptCost: '$150.00',
        attempts: '8',
        averagePayout: '$500.00, n = 2',
        breakevenPassRate: '30.0%',
        formula:
            'Pass rate 25.0% x funded value $500.00 - attempt cost $150.00 = -$25.00 per attempt',
        fundedValue: '$500.00, n = 2',
        fundedValueToAttemptCost: '$3.33 for each $1 of cost',
        key: 'plan-a',
        marginAboveBreakeven: 'No',
        modeledEvPerAttempt: '$55.00',
        modeledFundedValue: '$900.00',
        modeledPassRate: '30.0%',
        modeledPayoutRate: '40.0%',
        modeledPayoutsPerPaidFunded: '3.75',
        modeledUnavailableReason: null,
        passRate: '25.0% (n = 8)',
        payoutRate: '100.0% (n = 2)',
        payoutsPerPaidFunded: '1.00, n = 2',
        plan: 'Alpha Prop $50K',
        realizedEvPerAttempt: '-$25.00',
        sortValues: {
            attemptCost: 15_000,
            attempts: 8,
            averagePayout: 50_000,
            breakevenPassRate: 0.3,
            fundedValue: 50_000,
            fundedValueToAttemptCost: 2.33,
            marginAboveBreakeven: 0,
            modeledEvPerAttempt: 55,
            modeledFundedValue: 900,
            modeledPassRate: 0.3,
            modeledPayoutRate: 0.4,
            modeledPayoutsPerPaidFunded: 3.75,
            passRate: 0.25,
            payoutRate: 1,
            payoutsPerPaidFunded: 1,
            realizedEvPerAttempt: -2500,
        },
        ...overrides,
    };
}

const RATE_NOTE = 'A percentage appears from 10 attempts.';

describe('AttemptEconomicsCard', () => {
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

    function render(rows: readonly Row[]) {
        act(() => {
            root.render(
                <AttemptEconomicsCard
                    model={{
                        disclosures: [],
                        horizonDays: 365,
                        rateNote: RATE_NOTE,
                        rows,
                    }}
                />,
            );
        });
    }

    it('compares your own result with the simulation and keeps the rest behind the columns button', () => {
        render([row()]);
        const headers = [...container.querySelectorAll(':scope thead th')].map(
            (header) => header.textContent,
        );
        expect(headers).toContain('Your own per attempt');
        expect(headers).toContain('Expected per attempt, one account');
        expect(headers).not.toContain('Payouts once funded');
        expect(
            [...container.querySelectorAll('button')].map(
                (button) => button.textContent,
            ),
        ).toContain('Columns');
    });

    it('says from how many results a percentage appears', () => {
        render([row()]);
        expect(container.textContent).toContain(RATE_NOTE);
    });

    it('prints the filled formula for each plan', () => {
        render([row()]);
        expect(calculationNotesText(container)).toContain(
            'Alpha Prop $50K: Pass rate 25.0% x funded value $500.00 - attempt cost $150.00 = -$25.00 per attempt',
        );
        expect(container.textContent).toContain('25.0% (n = 8)');
    });

    it('prints n/a for a plan with no fully observed funded cohort', () => {
        render([row({ formula: 'n/a', fundedValueToAttemptCost: 'n/a' })]);
        expect(infoText(container, 'What your attempts earn')).not.toContain(
            'Alpha Prop $50K: n/a',
        );
    });
});
