import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import TradingInputs, {
    PLAUSIBILITY_NOTE_ID,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/TradingInputs';
import { Locale } from '~/lib/i18n/Locale';

import { withMessages } from '../../../stubs/withMessages';
import { tradingInputsProperties } from './tradingInputsFixture';

const PLAUSIBILITY_WINRATE = 0.7;
const PLAUSIBILITY_RR = 1;
const INITIAL_TRADES_PER_DAY = 3;

interface HarnessProperties {
    onTradesPerDayChange?: (n: number) => void;
    tradesPerDayRef: { current: ((n: number) => void) | null };
}

function blur(id: string) {
    const input = field(id);
    act(() => {
        input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    });
}

function field(id: string): HTMLInputElement {
    const input = document.body.querySelector<HTMLInputElement>(`#${id}`);
    if (input === null) throw new Error(`no input ${id}`);
    return input;
}

function Harness({
    onTradesPerDayChange = vi.fn(),
    tradesPerDayRef,
}: HarnessProperties) {
    const [tradesPerDay, setTradesPerDay] = useState(INITIAL_TRADES_PER_DAY);
    tradesPerDayRef.current = setTradesPerDay;
    return (
        <TradingInputs
            {...tradingInputsProperties({
                onTradesPerDayChange: (n) => {
                    setTradesPerDay(n);
                    onTradesPerDayChange(n);
                },
                rrRatio: PLAUSIBILITY_RR,
                tradesPerDay,
                winrate: PLAUSIBILITY_WINRATE,
            })}
        />
    );
}

function note(): HTMLElement {
    const element = document.querySelector<HTMLElement>(
        `#${PLAUSIBILITY_NOTE_ID}`,
    );
    if (element === null) throw new Error('no plausibility note');
    return element;
}

function pressEnter(id: string) {
    const input = field(id);
    act(() => {
        input.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
        );
    });
}

function type(id: string, text: string) {
    const input = field(id);
    act(() => {
        Reflect.set(HTMLInputElement.prototype, 'value', text, input);
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

describe('TradingInputs plausibility note live region (F-V22, PT-86b)', () => {
    let container: HTMLDivElement;
    let root: Root;
    let tradesPerDayRef: HarnessProperties['tradesPerDayRef'];

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        tradesPerDayRef = { current: null };
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function renderInputs(onTradesPerDayChange?: (n: number) => void) {
        act(() => {
            root.render(
                <Harness
                    onTradesPerDayChange={onTradesPerDayChange}
                    tradesPerDayRef={tradesPerDayRef}
                />,
            );
        });
    }

    it('is a polite status region that names the pace entered', () => {
        renderInputs();
        expect(note().getAttribute('role')).toBe('status');
        expect(note().textContent).toContain(
            `${INITIAL_TRADES_PER_DAY} trades a day`,
        );
    });

    it('names the note from both the trades per day and the compounding start fields', () => {
        renderInputs();
        expect(field('trades-per-day').getAttribute('aria-describedby')).toBe(
            PLAUSIBILITY_NOTE_ID,
        );
        expect(
            field('compounding-start').getAttribute('aria-describedby'),
        ).toBe(PLAUSIBILITY_NOTE_ID);
    });

    it('keeps the trades per day field live and the announced text unchanged while typing', () => {
        const onTradesPerDayChange = vi.fn();
        renderInputs(onTradesPerDayChange);
        const before = note().textContent;
        type('trades-per-day', '6');
        expect(onTradesPerDayChange).toHaveBeenLastCalledWith(6);
        expect(field('trades-per-day').value).toBe('6');
        expect(note().textContent).toBe(before);
        type('trades-per-day', '60');
        expect(note().textContent).toBe(before);
    });

    it('commits the pace into the note on blur', () => {
        renderInputs();
        type('trades-per-day', '6');
        blur('trades-per-day');
        expect(note().textContent).toContain('6 trades a day');
        expect(note().textContent).not.toContain(
            `${INITIAL_TRADES_PER_DAY} trades per day`,
        );
    });

    it('commits the pace into the note on Enter, then holds the next edit until it is committed', () => {
        renderInputs();
        type('trades-per-day', '7');
        pressEnter('trades-per-day');
        expect(note().textContent).toContain('7 trades a day');
        type('trades-per-day', '9');
        expect(note().textContent).toContain('7 trades a day');
        expect(note().textContent).not.toContain('9 trades a day');
        blur('trades-per-day');
        expect(note().textContent).toContain('9 trades a day');
    });

    it('follows a pace changed from outside the field at once', () => {
        renderInputs();
        act(() => {
            tradesPerDayRef.current?.(12);
        });
        expect(note().textContent).toContain('12 trades a day');
    });

    it('does not change the note while the compounding start is typed', () => {
        renderInputs();
        const before = note().textContent;
        type('compounding-start', '5000');
        expect(note().textContent).toBe(before);
    });

    it('commits the compounding start into the note on blur', () => {
        renderInputs();
        const before = note().textContent;
        type('compounding-start', '5000');
        blur('compounding-start');
        expect(note().textContent).not.toBe(before);
        expect(note().textContent).toContain('$5,000');
    });

    it('says more than 1,000x and drops the amount once the pace compounds past the cap', () => {
        renderInputs();
        type('compounding-start', '5000');
        blur('compounding-start');
        expect(note().textContent).toContain('$5,000');
        act(() => {
            tradesPerDayRef.current?.(4);
        });
        expect(note().textContent).toContain(
            'with a win rate of 70% and 1:1 (normal is up to +0.3R, strong up to +0.35R). Kelly would grow your own money by 8.58% per trade; with 4 trades a day for 21 trading days it becomes more than 1,000×',
        );
        expect(note().textContent).not.toContain('$5,000');
    });

    it('commits the compounding start into the note on Enter', () => {
        renderInputs();
        type('compounding-start', '2500');
        pressEnter('compounding-start');
        expect(note().textContent).toContain('$2,500');
    });

    describe('in Dutch', () => {
        beforeEach(() => {
            act(() => {
                root.render(
                    withMessages(
                        Locale.Dutch,
                        <Harness tradesPerDayRef={tradesPerDayRef} />,
                    ),
                );
            });
        });

        it.each([
            ['2.500', '$\u{A0}2.500'],
            ['2500,50', '$\u{A0}2.501'],
            ['2500.50', '$\u{A0}2.501'],
        ])('reads a compounding start of %s as %s', (typed, amount) => {
            type('compounding-start', typed);
            expect(field('compounding-start').value).toBe(typed);
            blur('compounding-start');
            expect(note().textContent).toContain(amount);
            expect(
                field('compounding-start').getAttribute('aria-invalid'),
            ).toBeNull();
        });

        it.each(['1,2,3', '1.2.3', '2,500.50', '$ 2.500', 'veel'])(
            'refuses a compounding start of %s instead of guessing',
            (typed) => {
                const before = note().textContent;
                type('compounding-start', typed);
                blur('compounding-start');
                expect(note().textContent).toBe(before);
                expect(
                    field('compounding-start').getAttribute('aria-invalid'),
                ).toBe('true');
                expect(container.textContent).toContain(
                    'Vul een bedrag boven 0 in.',
                );
            },
        );
    });
});
