import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AccountingDateControls } from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingDateControls';
import {
    type AccountingDateRange,
    AccountingGrouping,
} from '~/lib/accounting/visualization';

import { pickOption } from '../../prop-calculator/accounts/pickOption';

const BOOKS: AccountingDateRange = { from: '2025-11-01', to: '2026-12-19' };

function Controls() {
    const [range, setRange] = useState(BOOKS);
    return (
        <AccountingDateControls
            bounds={BOOKS}
            grouping={AccountingGrouping.Month}
            onChange={(next) => setRange(next)}
            range={range}
        />
    );
}

function select(label: string): HTMLElement {
    const found = document.querySelector<HTMLElement>(
        `[role="combobox"][aria-label="${CSS.escape(label)}"]`,
    );
    if (found === null) throw new Error(`no ${label} choice`);
    return found;
}

describe('the period of the accounting charts', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<Controls />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('offers only the parts of a year that have bookings', async () => {
        await pickOption(select('Period'), '2025');
        act(() => {
            select('Part of the year').dispatchEvent(
                new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
            );
        });
        expect(
            [...document.querySelectorAll('[role="option"]')].map(
                ({ textContent }) => textContent,
            ),
        ).toEqual(['Full year', 'Q4 2025', 'Nov 2025', 'Dec 2025']);
    });

    it('says which dates the figures are for until new dates are chosen', async () => {
        await pickOption(select('Period'), '2025');
        await pickOption(select('Period'), 'Custom range');
        expect(container.textContent).toContain('Choose custom dates');
        expect(container.textContent).toContain(
            'The figures below are for 1 Nov to 31 Dec 2025.',
        );
    });
});
