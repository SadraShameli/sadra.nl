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

import { MonthlyPayoutChart } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/MonthlyPayoutChart';
import {
    type RepeatabilityCardModel,
    type StatementCardModel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { RepeatabilityCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/RepeatabilityCard';
import { StatementCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/StatementCard';

import { infoText } from '../infoPopover';

const STATEMENT: StatementCardModel = {
    caveat: 'A month mixes accounts you bought at different times.',
    chart: [
        { month: '2026-06', payouts: 900, spend: 350 },
        { month: '2026-07', payouts: 1200, spend: 400 },
    ],
    months: [
        {
            cumulativeNet: '$550.00',
            isPartial: false,
            key: '2026-06',
            meetsMultipleTarget: null,
            meetsPayoutTarget: true,
            month: '2026-06',
            multiple: '2.57x',
            net: '$550.00',
            payoutCount: '1',
            payoutGrowth: 'n/a',
            payouts: '$900.00',
            spend: '$350.00',
            trailingThreeMonthMultiple: '2.57x',
        },
        {
            cumulativeNet: '$1,350.00',
            isPartial: true,
            key: '2026-07',
            meetsMultipleTarget: null,
            meetsPayoutTarget: false,
            month: '2026-07',
            multiple: '3.00x',
            net: '$800.00',
            payoutCount: '2',
            payoutGrowth: '33.3%',
            payouts: '$1,200.00',
            spend: '$400.00',
            trailingThreeMonthMultiple: '2.80x',
        },
    ],
    purchaseCohorts: [],
    targetDollars: 1000,
};

const REPEATABILITY: RepeatabilityCardModel = {
    basisNote:
        'All figures are net per month, only the goal compares your payouts.',
    overall: {
        best: '$800.00',
        count: '1',
        mean: '$550.00',
        shareAtOrAboveTarget: '0.0% (n = 1)',
        sharePositive: '100.0% (n = 1)',
        standardDeviation: 'n/a',
        worst: '$550.00',
    },
    perSlot: null,
};

describe('StatementCard and RepeatabilityCard', () => {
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

    it('shows the newest month first, with the result before the details, and keeps the rest behind the columns button', () => {
        act(() => {
            root.render(<StatementCard model={STATEMENT} />);
        });
        const rows = [...container.querySelectorAll(':scope table tr')].map(
            (tableRow) =>
                [...tableRow.querySelectorAll('th, td')].map(
                    (cell) => cell.textContent,
                ),
        );
        expect(rows).toEqual([
            [
                'Month',
                'Net',
                'Spend',
                'Payouts received',
                'Return',
                'Goal reached',
            ],
            [
                'Jul 2026(not over yet)',
                '$800.00',
                '$400.00',
                '$1,200.00',
                '3.00x',
                'Not yet',
            ],
            ['Jun 2026', '$550.00', '$350.00', '$900.00', '2.57x', 'Yes'],
        ]);
        expect(
            [...container.querySelectorAll('button')].map(
                (button) => button.textContent,
            ),
        ).toContain('Columns');
    });

    it('draws the monthly payout target as a reference line at the target dollars', () => {
        act(() => {
            root.render(
                <MonthlyPayoutChart
                    points={STATEMENT.chart}
                    targetDollars={1000}
                />,
            );
        });
        expect(
            container.querySelectorAll('.recharts-reference-line'),
        ).toHaveLength(1);
        expect(container.textContent).toContain('Target');
    });

    it('draws no target line without a target', () => {
        act(() => {
            root.render(
                <MonthlyPayoutChart
                    points={STATEMENT.chart}
                    targetDollars={null}
                />,
            );
        });
        expect(
            container.querySelectorAll('.recharts-reference-line'),
        ).toHaveLength(0);
    });

    it('labels the net basis and the payouts basis and leaves out the deviation below two months', () => {
        act(() => {
            root.render(<RepeatabilityCard model={REPEATABILITY} />);
        });
        const info = infoText(container, 'Good and bad months');
        expect(info).toContain(
            'All figures are net per month, only the goal compares your payouts.',
        );
        expect(info).toContain(
            'All figures are net per month, only the goal compares your payouts.',
        );
        const terms = [...container.querySelectorAll(':scope tbody th')].map(
            (term) => term.textContent,
        );
        expect(terms).toContain('Average of the full months');
        expect(terms).toContain('Months that reached the goal');
        expect(terms).not.toContain('Difference between months');
        expect(container.textContent).not.toContain('n/a');
    });

    it('prints both shares as sampled rates with their n', () => {
        act(() => {
            root.render(<RepeatabilityCard model={REPEATABILITY} />);
        });
        expect(container.textContent).toContain('100.0% (n = 1)');
        expect(container.textContent).toContain('0.0% (n = 1)');
    });
});
