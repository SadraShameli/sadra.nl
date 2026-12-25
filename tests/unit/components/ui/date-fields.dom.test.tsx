import { act, type ReactNode, useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DatePicker } from '~/components/ui/date-picker';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import { IsoDatePicker } from '~/components/ui/iso-date-picker';
import { Locale } from '~/lib/i18n/Locale';
import { localIsoDate } from '~/lib/localDate';

import { withMessages } from '../../../stubs/withMessages';
import { typeInto } from '../formDialog';

const TODAY = new Date(2026, 11, 24, 12);

function DateHarness({ onValue }: { readonly onValue: (date?: Date) => void }) {
    const [value, setValue] = useState<Date | undefined>(
        new Date(2026, 11, 24),
    );
    return (
        <DatePicker
            minDate={new Date(2026, 0, 1)}
            onChange={(next) => {
                setValue(next);
                onValue(next);
            }}
            value={value}
        />
    );
}

function IsoHarness({ onValue }: { readonly onValue: (text: string) => void }) {
    const [value, setValue] = useState('2026-12-24');
    return (
        <IsoDatePicker
            onChange={(next) => {
                setValue(next);
                onValue(next);
            }}
            value={value}
        />
    );
}

function monthNames() {
    return [...document.querySelectorAll(':scope [role="grid"]')].map((grid) =>
        grid.getAttribute('aria-label'),
    );
}

function showWide(isWide: boolean) {
    vi.stubGlobal('matchMedia', () => ({
        addEventListener: vi.fn(),
        matches: isWide,
        removeEventListener: vi.fn(),
    }));
}

describe('the date fields', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.useFakeTimers({ now: TODAY, toFake: ['Date'] });
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    function render(content: ReactNode, locale = Locale.English) {
        act(() => {
            root.render(withMessages(locale, content));
        });
    }

    function input(): HTMLInputElement {
        const found = container.querySelector('input');
        if (found === null) throw new Error('no input');
        return found;
    }

    function leave() {
        act(() => {
            input().dispatchEvent(
                new FocusEvent('focusout', { bubbles: true }),
            );
        });
    }

    function openFilter() {
        const onChange = vi.fn<(range: DateRange | undefined) => void>();
        render(
            <FilterDateRange
                label="Date"
                onChange={onChange}
                placeholder="Any date"
                value={undefined}
            />,
        );
        act(() => {
            container.querySelector('button')?.click();
        });
        return onChange;
    }

    it.each([
        [Locale.English, '24 Dec 2026'],
        [Locale.Dutch, '24 dec 2026'],
    ])('shows the normal date in %s', (locale, text) => {
        render(<IsoHarness onValue={vi.fn()} />, locale);
        expect(input().value).toBe(text);
    });

    it('accepts a typed date and passes unreadable text on instead of dropping it', () => {
        const onValue = vi.fn();
        render(<IsoHarness onValue={onValue} />);
        typeInto(input(), '3-11-2026');
        expect(onValue).toHaveBeenLastCalledWith('2026-11-03');
        expect(input().value).toBe('3-11-2026');
        leave();
        expect(input().value).toBe('3 Nov 2026');
        typeInto(input(), 'soon');
        leave();
        expect(onValue).toHaveBeenLastCalledWith('soon');
        expect(input().value).toBe('soon');
    });

    it('goes back to the last date when a field of whole dates cannot take the text', () => {
        const onValue = vi.fn();
        render(<DateHarness onValue={onValue} />);
        for (const text of ['soon', '1-1-2020']) {
            typeInto(input(), text);
            expect(input().value).toBe(text);
            leave();
            expect(input().value).toBe('24 Dec 2026');
        }
        expect(onValue).not.toHaveBeenCalled();
        typeInto(input(), '');
        expect(onValue).toHaveBeenLastCalledWith(undefined);
    });

    it('shows last month and this month, Monday first, without days of other months or days to come', () => {
        showWide(true);
        openFilter();
        expect(monthNames()).toEqual(['November 2026', 'December 2026']);
        expect(
            document.querySelector('thead th')?.getAttribute('aria-label'),
        ).toBe('Monday');
        const days = [
            ...document.querySelectorAll<HTMLButtonElement>('button[data-day]'),
        ].filter(
            (day) => day.closest('[aria-hidden="true"], .invisible') === null,
        );
        expect(new Set(days.map(({ dataset }) => dataset.day)).size).toBe(
            days.length,
        );
        expect(
            days.find(({ dataset }) => dataset.day === '2026-12-25')?.disabled,
        ).toBe(true);
    });

    it('shows this month alone on the phone', () => {
        showWide(false);
        openFilter();
        expect(monthNames()).toEqual(['December 2026']);
    });

    it('offers quick choices', () => {
        showWide(true);
        const onChange = openFilter();
        const choice = [...document.querySelectorAll('button')].find(
            ({ textContent }) => textContent === 'Last 30 days',
        );
        act(() => {
            choice?.click();
        });
        const [range] = onChange.mock.lastCall ?? [];
        expect(range?.from && localIsoDate(range.from)).toBe('2026-11-25');
        expect(range?.to && localIsoDate(range.to)).toBe('2026-12-24');
        expect(document.querySelector('[role="grid"]')).toBeNull();
    });
});
