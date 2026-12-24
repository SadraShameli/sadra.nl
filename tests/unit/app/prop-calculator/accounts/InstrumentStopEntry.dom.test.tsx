import { act, type ReactNode, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    DEFAULT_ENTRY_INSTRUMENT,
    InstrumentStopEntry,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/InstrumentStopEntry';
import { Locale } from '~/lib/i18n/Locale';
import { InstrumentSymbol } from '~/lib/prop-calculator';

import { withMessages } from '../../../../stubs/withMessages';
import { typeInto } from '../../../components/formDialog';

vi.mock('~/components/ui/select', () => ({
    Select: ({
        children,
        onValueChange,
        value,
    }: {
        readonly children: ReactNode;
        readonly onValueChange: (value: string) => void;
        readonly value: string;
    }) => (
        <select
            data-testid="instrument"
            onChange={(event) => {
                onValueChange(event.target.value);
            }}
            value={value}
        >
            {children}
        </select>
    ),
    SelectContent: ({ children }: { readonly children: ReactNode }) => (
        <>{children}</>
    ),
    SelectItem: ({
        children,
        value,
    }: {
        readonly children: ReactNode;
        readonly value: string;
    }) => <option value={value}>{children}</option>,
    SelectTrigger: () => null,
    SelectValue: () => null,
}));

function StopHarness({ onStop }: { readonly onStop: (text: string) => void }) {
    const [stopInput, setStopInput] = useState('');
    return (
        <InstrumentStopEntry
            instrument={DEFAULT_ENTRY_INSTRUMENT}
            instrumentId="entry-instrument"
            onInstrumentChange={() => undefined}
            onStopInputChange={(text) => {
                setStopInput(text);
                onStop(text);
            }}
            stopId="entry-stop"
            stopInput={stopInput}
        />
    );
}

describe('InstrumentStopEntry', () => {
    let container: HTMLDivElement;
    let root: Root;
    const onInstrumentChange = vi.fn();
    const onStopInputChange = vi.fn();

    function render() {
        act(() => {
            root.render(
                <InstrumentStopEntry
                    instrument={DEFAULT_ENTRY_INSTRUMENT}
                    instrumentId="entry-instrument"
                    onInstrumentChange={onInstrumentChange}
                    onStopInputChange={onStopInputChange}
                    stopId="entry-stop"
                    stopInput="12"
                >
                    <span>extra</span>
                </InstrumentStopEntry>,
            );
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        onInstrumentChange.mockReset();
        onStopInputChange.mockReset();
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

    it('defaults to NQ and shows the stop it was given and its children', () => {
        render();

        expect(DEFAULT_ENTRY_INSTRUMENT).toBe(InstrumentSymbol.NQ);
        expect(
            container.querySelector<HTMLInputElement>('#entry-stop')?.value,
        ).toBe('12');
        expect(container.textContent).toContain('extra');
    });

    it('reports a changed instrument as the typed symbol', () => {
        render();
        const select = container.querySelector<HTMLSelectElement>(
            '[data-testid="instrument"]',
        );
        if (select === null) throw new Error('no instrument select');

        act(() => {
            select.value = InstrumentSymbol.MNQ;
            select.dispatchEvent(new Event('change', { bubbles: true }));
        });

        expect(onInstrumentChange).toHaveBeenCalledExactlyOnceWith(
            InstrumentSymbol.MNQ,
        );
    });

    it('ignores a value that is not an instrument', () => {
        render();
        const select = container.querySelector<HTMLSelectElement>(
            '[data-testid="instrument"]',
        );
        if (select === null) throw new Error('no instrument select');
        const option = document.createElement('option');
        option.value = 'NOT-AN-INSTRUMENT';
        select.append(option);

        act(() => {
            select.value = 'NOT-AN-INSTRUMENT';
            select.dispatchEvent(new Event('change', { bubbles: true }));
        });

        expect(onInstrumentChange).not.toHaveBeenCalled();
    });

    it('reports the typed stop text', () => {
        render();
        const input = container.querySelector<HTMLInputElement>('#entry-stop');
        if (input === null) throw new Error('no stop input');

        act(() => {
            Object.getOwnPropertyDescriptor(
                window.HTMLInputElement.prototype,
                'value',
            )?.set?.call(input, '7.5');
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });

        expect(onStopInputChange).toHaveBeenCalledExactlyOnceWith('7.5');
    });

    function stopField(): HTMLInputElement {
        const input = container.querySelector<HTMLInputElement>('#entry-stop');
        if (input === null) throw new Error('no stop input');
        return input;
    }

    it.each([
        ['7,5', '7.5'],
        ['7.5', '7.5'],
        ['0.375', '0.375'],
        ['1.250', '1250'],
    ])('reads a Dutch stop of %s as %s points', (typed, canonical) => {
        act(() => {
            root.render(
                withMessages(
                    Locale.Dutch,
                    <StopHarness onStop={onStopInputChange} />,
                ),
            );
        });
        typeInto(stopField(), typed);
        expect(onStopInputChange).toHaveBeenLastCalledWith(canonical);
        expect(stopField().value).toBe(typed);
        expect(stopField().getAttribute('aria-invalid')).toBeNull();
        expect(container.querySelector('[role="alert"]')).toBeNull();
    });

    it('marks an unreadable stop in both languages and clears the mark when it is emptied', () => {
        for (const [locale, message] of [
            [Locale.Dutch, 'Vul een stopafstand van 0,25 tot 10.000 punten in'],
            [
                Locale.English,
                'Enter a stop distance from 0.25 to 10,000 points',
            ],
        ] as const) {
            act(() => {
                root.render(
                    withMessages(
                        locale,
                        <StopHarness key={locale} onStop={onStopInputChange} />,
                    ),
                );
            });
            typeInto(stopField(), '7,5,1');
            expect(stopField().getAttribute('aria-invalid')).toBe('true');
            const errorId = stopField().getAttribute('aria-describedby') ?? '';
            expect(
                container.querySelector(`#${CSS.escape(errorId)}`)?.textContent,
            ).toBe(message);
            typeInto(stopField(), '');
            expect(stopField().getAttribute('aria-invalid')).toBeNull();
            expect(container.textContent).not.toContain(message);
        }
    });
});
