import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type ViolationsCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { ViolationsCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/ViolationsCard';

import { infoText } from '../infoPopover';

describe('ViolationsCard', () => {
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

    function render(model: ViolationsCardModel) {
        act(() => {
            root.render(<ViolationsCard model={model} />);
        });
    }

    it('says no violations are recorded yet when the model is empty', () => {
        render({
            disclosures: [],
            netCost: '$0',
            netCostShareOfNetCash: null,
            rows: [],
        });
        expect(container.textContent).toContain('No violations yet');
        expect(container.textContent).not.toMatch(/%/);
    });

    it('lists each violation once with its date and a link to the log of the account, under the total', () => {
        render({
            disclosures: ['A disclosure line'],
            netCost: '$150',
            netCostShareOfNetCash: '10%',
            rows: [
                {
                    account: 'Alpha',
                    cost: '$150',
                    costCents: 15_000,
                    href: '/profile/prop-calculator/accounts/a?tab=log',
                    key: 'a',
                    kind: 'Position too large',
                    occurredOn: '2026-12-16',
                    source: 'Added by you',
                },
                {
                    account: 'Beta',
                    cost: 'n/a',
                    costCents: null,
                    href: '/profile/prop-calculator/accounts/b?tab=log',
                    key: 'b',
                    kind: 'Position too large',
                    occurredOn: '2026-11-20',
                    source: 'Found in your journal',
                },
            ],
        });
        expect(container.textContent).toContain(
            'Together $150, 10% of your net.',
        );
        const rows = [...container.querySelectorAll(':scope tbody tr')];
        expect(rows.map((row) => row.querySelector('a')?.textContent)).toEqual([
            'Alpha',
            'Beta',
        ]);
        expect(rows[0]?.querySelector('a')?.getAttribute('href')).toContain(
            '/accounts/a?tab=log',
        );
        expect(rows[0]?.textContent).toContain('16 Dec 2026');
        expect(rows[0]?.textContent).toContain('Added by you');
        expect(rows[1]?.textContent).toContain('No amount filled in.');
        expect(infoText(container, 'Violations')).toContain(
            'A disclosure line',
        );
    });
});
