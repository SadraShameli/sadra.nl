import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useForm } from 'react-hook-form';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PercentInput } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PercentInput';
import { FormNumberField } from '~/components/FormFields';
import { NumberInput, TypedNumberInput } from '~/components/TypedNumberInput';
import { Locale } from '~/lib/i18n/Locale';
import {
    EntryTextKind,
    parseCountText,
    parseMoneyText,
} from '~/lib/prop-accounts';

import { withMessages } from '../../stubs/withMessages';
import { typeInto } from './formDialog';
import { appendTo, pasteOver, typeOver } from './numberTyping';

const { Dutch, English } = Locale;

describe('number fields outside the checked field', () => {
    let container: HTMLDivElement;
    let root: Root;
    let latest: number | string = '';

    function Discount({ start }: { readonly start: number }) {
        const [percent, setPercent] = useState(start);
        return (
            <PercentInput
                id="discount"
                onChange={(next) => {
                    if (!Number.isFinite(next)) return;
                    const clamped = Math.min(100, Math.max(0, next));
                    latest = clamped;
                    setPercent(clamped);
                }}
                value={percent}
            />
        );
    }

    function FormNumber({ start }: { readonly start: number }) {
        const [value, setValue] = useState(start);
        return (
            <NumberInput
                onChange={(next) => {
                    latest = next;
                    setValue(next);
                }}
                value={value}
            />
        );
    }

    function Money({
        isGrouped,
        start,
    }: {
        readonly isGrouped?: boolean;
        readonly start: string;
    }) {
        const [value, setValue] = useState(start);
        return (
            <TypedNumberInput
                isGrouped={isGrouped}
                onChange={(next) => {
                    latest = next;
                    setValue(next);
                }}
                value={value}
            />
        );
    }

    function render(locale: Locale, field: React.ReactNode): HTMLInputElement {
        act(() => root.render(null));
        act(() => root.render(withMessages(locale, field)));
        const input = container.querySelector('input');
        if (input === null) throw new Error('no input');
        return input;
    }

    function dollars(): null | number {
        const money = parseMoneyText(String(latest));
        return money.kind === EntryTextKind.Valid ? money.cents / 100 : null;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        latest = '';
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    it.each([
        [Dutch, '7,5', 7.5],
        [Dutch, '7.5', 7.5],
        [Dutch, ',5', 0.5],
        [Dutch, '.5', 0.5],
        [Dutch, '12,5', 12.5],
        [English, '7,5', 7.5],
        [English, '7.5', 7.5],
        [English, ',5', 0.5],
        [English, '.5', 0.5],
        [English, '12,5', 12.5],
    ])(
        'reads the %s discount %s typed or pasted over another discount',
        (locale, typed, percent) => {
            for (const start of [0, 7, 33.5]) {
                const input = render(locale, <Discount start={start} />);
                typeOver(input, typed);
                expect(latest).toBe(percent);
                expect(input.value).toBe(typed);
                pasteOver(render(locale, <Discount start={start} />), typed);
                expect(latest).toBe(percent);
            }
        },
    );

    it('marks an unreadable discount and shows the used one again after leaving', () => {
        const input = render(English, <Discount start={7} />);
        typeInto(input, ',');
        expect(input.value).toBe(',');
        expect(input.getAttribute('aria-invalid')).toBe('true');
        act(() => input.focus());
        act(() => input.blur());
        expect(input.value).toBe('7');
        expect(input.getAttribute('aria-invalid')).not.toBe('true');
    });

    it.each(['x', '%', ',,'])(
        'forgets the unreadable %s when the form is reset',
        (added) => {
            let reset: (() => void) | undefined;
            function ResetForm() {
                const form = useForm({ defaultValues: { amount: 500 } });
                reset = () => form.reset();
                return (
                    <FormNumberField
                        control={form.control}
                        label="Amount"
                        name="amount"
                    />
                );
            }
            const input = render(English, <ResetForm />);
            act(() => input.focus());
            typeInto(input, `500${added}`);
            expect(input.value).toBe(`500${added}`);
            act(() => input.blur());
            act(() => reset?.());
            expect(input.value).toBe('500');
            expect(input.getAttribute('aria-invalid')).not.toBe('true');
        },
    );

    it('keeps what is being typed when the owner of the value draws again', () => {
        const input = render(English, <FormNumber start={500} />);
        typeInto(input, '7,');
        act(() =>
            root.render(withMessages(English, <FormNumber start={500} />)),
        );
        expect(input.value).toBe('7,');
        appendTo(input, '5');
        expect(latest).toBe(7.5);
        expect(input.value).toBe('7,5');
    });

    it('leaves an amount with very many decimals without an error', () => {
        const typed = `0.${'1'.repeat(120)}`;
        const input = render(English, <Money isGrouped start="" />);
        act(() => input.focus());
        pasteOver(input, typed);
        act(() => input.blur());
        expect(input.value).toBe(typed);
    });

    it.each([
        [Dutch, '1250', 1250],
        [Dutch, '1.250', 1250],
        [Dutch, '49876.50', 49_876.5],
        [English, '1,250', 1250],
        [English, '1.250', 1.25],
        [English, '49876.50', 49_876.5],
        [English, '49876,50', 49_876.5],
    ])('gives a form the %s number %s', (locale, typed, value) => {
        const input = render(locale, <FormNumber start={450} />);
        typeOver(input, typed);
        expect(latest).toBe(value);
        expect(input.value).toBe(typed);
        pasteOver(render(locale, <FormNumber start={450} />), typed);
        expect(latest).toBe(value);
    });

    it.each([
        [Dutch, '1.250', '0'],
        [English, '1,250', '0'],
    ])(
        'refuses a %s form number %s that gets a fourth digit',
        (locale, typed, added) => {
            const input = render(locale, <FormNumber start={450} />);
            typeOver(input, typed);
            appendTo(input, added);
            expect(latest).toBe(Infinity);
            expect(input.value).toBe(`${typed}${added}`);
        },
    );

    it.each([
        [Dutch, '1.250', 1250],
        [Dutch, '12.5', 12.5],
        [Dutch, '$ 1.250,50', 1250.5],
        [English, '1,250', 1250],
        [English, '12,5', 12.5],
        [English, '12.5', 12.5],
        [English, '$1,250.50', 1250.5],
    ])('gives a money form the %s amount %s', (locale, typed, amount) => {
        const input = render(locale, <Money start="450" />);
        typeOver(input, typed);
        expect(dollars()).toBe(amount);
        expect(input.value).toBe(typed);
        pasteOver(render(locale, <Money start="450" />), typed);
        expect(dollars()).toBe(amount);
    });

    it.each([
        [Dutch, '1.250', ['1.2500', '1.25']],
        [Dutch, '$1.250', ['$1.2500']],
        [English, '1,250', ['1,2500', '1,25']],
    ])(
        'refuses a %s amount %s typed by hand that becomes one of %j',
        (locale, typed, changes) => {
            for (const changed of changes) {
                const input = render(locale, <Money start="" />);
                typeOver(input, typed);
                typeInto(input, changed);
                expect(dollars()).toBeNull();
                expect(parseCountText(String(latest)).kind).toBe(
                    EntryTextKind.Invalid,
                );
                expect(input.value).toBe(changed);
                typeInto(input, typed);
                expect(dollars()).toBe(1250);
            }
        },
    );

    it.each([Dutch, English])(
        'edits an amount shown grouped in %s',
        (locale) => {
            const input = render(locale, <Money isGrouped start="1200" />);
            act(() => input.focus());
            appendTo(input, '5');
            expect(input.value).toBe('12005');
            expect(dollars()).toBe(12_005);
        },
    );
});
