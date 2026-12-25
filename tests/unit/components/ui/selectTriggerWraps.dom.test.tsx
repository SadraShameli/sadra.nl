import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LedgerCombobox } from '~/app/[locale]/(dashboard)/profile/accounting/_components/LedgerCombobox';
import { FilterMultiSelect } from '~/components/ui/filter-multi-select';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { LedgerId } from '~/lib/accounting/core/ids';

const LONG_LEDGER = {
    code: '1400',
    id: LedgerId('1400'),
    label: '1400 Kantoorkosten met een uitzonderlijk lange omschrijving',
};

describe('SelectTrigger', () => {
    afterEach(() => {
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('wraps a long chosen text and grows with it instead of cutting it off', () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        const root = createRoot(container);
        act(() => {
            root.render(
                <Select value="long">
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="long">A long choice</SelectItem>
                    </SelectContent>
                </Select>,
            );
        });
        const classes = [
            ...(container.querySelector('[data-slot="select-trigger"]')
                ?.classList ?? []),
        ];
        expect(classes).toContain('md:min-h-9');
        expect(classes).not.toContain('h-9');
        expect(classes).not.toContain('whitespace-nowrap');
        expect(classes).not.toContain('[&>span]:truncate');
        act(() => {
            root.unmount();
        });
    });
});

describe.each([
    {
        control: (
            <LedgerCombobox
                onChange={vi.fn()}
                options={[LONG_LEDGER]}
                value={LONG_LEDGER}
            />
        ),
        name: 'LedgerCombobox',
    },
])('$name', ({ control }) => {
    it('wraps a long chosen text and grows with it instead of cutting it off', () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        const root = createRoot(container);
        act(() => {
            root.render(control);
        });
        const button = container.querySelector('button');
        const text = button?.querySelector('span');
        expect(text?.textContent).toContain(LONG_LEDGER.label);
        const classes = [...(button?.classList ?? [])];
        expect(classes).toContain('md:min-h-9');
        expect(classes).not.toContain('h-9');
        expect(classes).not.toContain('whitespace-nowrap');
        expect([...(text?.classList ?? [])]).not.toContain('truncate');
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });
});

describe('FilterMultiSelect', () => {
    it('stays on one line, gives a long choice all the room and names the filter in its title', () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        const root = createRoot(container);
        act(() => {
            root.render(
                <FilterMultiSelect
                    label="Income ledgers"
                    onChange={vi.fn()}
                    options={[
                        { label: LONG_LEDGER.label, value: LONG_LEDGER.id },
                    ]}
                    placeholder="Choose income ledgers"
                    selected={[LONG_LEDGER.id]}
                />,
            );
        });
        const text = container.querySelector(':scope button span');
        expect(text?.textContent).toBe(LONG_LEDGER.label);
        expect(text?.getAttribute('title')).toBe(
            `Income ledgers: ${LONG_LEDGER.label}`,
        );
        expect([...(text?.classList ?? [])]).toContain('md:truncate');
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });
});
