import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CalculatorInputsForm } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorInputsForm';
import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { CALCULATOR_SCALAR_BOUNDS } from '~/lib/schemas/url';

import { infoText } from './infoPopover';

const harness = vi.hoisted(() => {
    const typed: number[] = [];
    return {
        setRebuyLagDays: (value: number) => {
            typed.push(value);
        },
        thresholds: [] as unknown[],
        typed,
        userThresholds: { maxProfitFactor: 1.23 },
    };
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    async () => {
        const { defaultCalculatorState: defaults } =
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer');
        return {
            useCalculatorActions: () => ({
                setFundedHorizonDays: vi.fn(),
                setRebuyLagDays: harness.setRebuyLagDays,
            }),
            useCalculatorInputs: () => ({
                firms: [],
                state: { ...defaults(), rebuyLagDays: 2.5 },
            }),
        };
    },
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/TradingInputs',
    () => ({
        default: ({
            children,
            plausibilityThresholds,
        }: {
            children?: ReactNode;
            plausibilityThresholds?: unknown;
        }) => {
            harness.thresholds.push(plausibilityThresholds);
            return children;
        },
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolRulebook',
    () => ({
        useToolRulebook: () => ({
            rulebook: { plausibility: harness.userThresholds },
        }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmPlanPicker',
    () => ({
        default: () => null,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PlanStats',
    () => ({
        default: () => null,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/AppliedEvalLadderNotice',
    async (importOriginal) => ({
        ...(await importOriginal<object>()),
        AppliedEvalLadderNotice: () => null,
    }),
);

describe('CalculatorInputsForm rebuy lag field (PT-111, F-76)', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        harness.typed.length = 0;
        act(() => {
            root.render(<CalculatorInputsForm />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
    });

    function field(): HTMLInputElement {
        const input =
            container.querySelector<HTMLInputElement>('#rebuy-lag-days');
        if (input === null)
            throw new Error('A lost account is replaced the same day here.');
        return input;
    }

    it('hands the plausibility thresholds of the user to the trading inputs (PT-86b)', () => {
        expect(harness.thresholds.at(-1)).toBe(harness.userThresholds);
    });

    it('shows a labelled field beside the funded horizon holding the state value', () => {
        const label = container.querySelector('label[for="rebuy-lag-days"]');
        expect(label?.textContent).toBe('Rebuy after (days)');
        expect(field().value).toBe('2.5');
        const ids = [...container.querySelectorAll('input')].map(
            (input) => input.id,
        );
        expect(ids.indexOf('rebuy-lag-days')).toBe(
            ids.indexOf('funded-horizon-days') + 1,
        );
    });

    it('takes its bounds from the shared scalar bounds, marks a value outside them and passes nothing on', () => {
        const tooMuch = CALCULATOR_SCALAR_BOUNDS.rebuyLag.max + 1;
        act(() => {
            Reflect.set(
                HTMLInputElement.prototype,
                'value',
                String(tooMuch),
                field(),
            );
            field().dispatchEvent(new Event('input', { bubbles: true }));
        });
        expect(harness.typed).toEqual([]);
        expect(field().value).toBe(String(tooMuch));
        expect(field().getAttribute('aria-invalid')).toBe('true');
        expect(
            container.querySelector('[role="alert"]')?.textContent,
        ).toContain(String(CALCULATOR_SCALAR_BOUNDS.rebuyLag.max));
    });

    it('sends the typed lag to the setter as a number', () => {
        act(() => {
            Reflect.set(HTMLInputElement.prototype, 'value', '3.5', field());
            field().dispatchEvent(new Event('input', { bubbles: true }));
        });
        expect(harness.typed).toEqual([3.5]);
    });

    it('explains what the lag is', () => {
        expect(infoText(container, 'Rebuy after (days)')).toContain(
            'Trading days between losing an account and starting the next one.',
        );
        expect(defaultCalculatorState().rebuyLagDays).toBe(0);
    });
});
