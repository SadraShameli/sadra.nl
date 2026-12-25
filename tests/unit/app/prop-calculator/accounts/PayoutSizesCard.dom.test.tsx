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

import {
    PayoutBalanceBandKey,
    type PayoutSizesCardModel,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PayoutSizesCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/PayoutSizesCard';

function model(
    overrides: Partial<PayoutSizesCardModel> = {},
): PayoutSizesCardModel {
    return {
        byAccountSize: [],
        byBalance: [
            {
                count: '1',
                key: PayoutBalanceBandKey.LowBalance,
                label: 'Little left',
                mean: '$100.00, n = 1',
                median: '$100.00',
            },
            {
                count: '1',
                key: PayoutBalanceBandKey.AboveCushion,
                label: 'Enough left',
                mean: '$800.00, n = 1',
                median: '$800.00',
            },
            {
                count: '0',
                key: PayoutBalanceBandKey.NoSnapshot,
                label: 'Balance not known',
                mean: 'n/a',
                median: 'n/a',
            },
        ],
        byFirm: [],
        byStage: [],
        count: 2,
        disclosures: [],
        grossOnlyPayouts: 0,
        lowBalanceCount: 1,
        mean: '$450.00, n = 2',
        meanCaption: '5 payouts, copies counted once',
        median: '$450.00',
        p10: '$170.00',
        p90: '$730.00',
        sizesDollars: [100, 800],
        ...overrides,
    };
}

describe('PayoutSizesCard', () => {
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

    function render(value: PayoutSizesCardModel) {
        act(() => {
            root.render(<PayoutSizesCard model={value} />);
        });
    }

    it('shows the balance band rows with count, mean and median', () => {
        render(model());
        const title = [...container.querySelectorAll('h3')].find(
            (heading) => heading.textContent === 'By what was left',
        );
        const rows = [
            ...(title?.parentElement?.querySelectorAll(':scope tbody tr') ??
                []),
        ].map((tableRow) =>
            [...tableRow.querySelectorAll('th, td')].map(
                (cell) => cell.textContent,
            ),
        );
        expect(rows).toEqual([
            ['Little left', '1', '$100.00, n = 1', '$100.00'],
            ['Enough left', '1', '$800.00, n = 1', '$800.00'],
            [
                'Balance not known',
                '0',
                '-Not availableThere is no payout in this group.',
                '-Not availableThere is no payout in this group.',
            ],
        ]);
    });

    it('draws the payouts in round steps without a line about the width', () => {
        render(model());
        expect(container.textContent).not.toContain('Bucket width');
        expect(
            container.querySelectorAll('.recharts-bar-rectangle'),
        ).toHaveLength(2);
    });

    it('says no paid payout yet when there is none', () => {
        render(model({ count: 0, sizesDollars: [] }));
        expect(container.textContent).toContain('No payouts yet');
    });
});
