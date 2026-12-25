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

import AccountsPassedDistributionChart from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/AccountsPassedDistributionChart';
import { PERCENT_SCALE } from '~/components/ui/chart/value-scale';

describe('AccountsPassedDistributionChart caption prop (PT-61b)', () => {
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
    });

    it('names the accounts that pass when no caption is given', () => {
        act(() => {
            root.render(
                <AccountsPassedDistributionChart
                    distribution={[0.5, 0.3, 0.2]}
                />,
            );
        });
        expect(container.textContent).toContain('Number of accounts that pass');
    });

    it('shows the given caption instead, for a payouts-per-funded-account distribution', () => {
        act(() => {
            root.render(
                <AccountsPassedDistributionChart
                    caption="# payouts per funded account"
                    distribution={[0.4, 0.35, 0.25]}
                />,
            );
        });
        expect(container.textContent).toContain('# payouts per funded account');
        expect(container.textContent).not.toContain(
            'Number of accounts that pass',
        );
    });

    it('numbers the scale in round steps and marks where half has passed', () => {
        act(() => {
            root.render(
                <AccountsPassedDistributionChart
                    distribution={[0.41, 0.59]}
                    scale={PERCENT_SCALE}
                />,
            );
        });
        expect(numbersOf('yAxis')).toEqual(['0%', '25%', '50%', '75%', '100%']);
        expect(container.textContent).toContain('Half passed');
    });

    it('stops at the last bar that can be seen and joins the rest', () => {
        act(() => {
            root.render(
                <AccountsPassedDistributionChart
                    distribution={[0.4, 0.3, 0.297, 0.002, 0.001, 0]}
                    halfThreshold={false}
                />,
            );
        });
        expect(numbersOf('xAxis')).toEqual(['0', '1', '2', '3+']);
    });

    function numbersOf(axis: string): string[] {
        return [
            ...container.querySelectorAll(
                `:scope .recharts-${axis}-tick-labels .recharts-cartesian-axis-tick-value`,
            ),
        ].map((label) => label.textContent);
    }
});
