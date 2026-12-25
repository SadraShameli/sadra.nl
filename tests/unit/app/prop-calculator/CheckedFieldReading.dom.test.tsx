import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CheckedField } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CheckedField';
import { RuleNumberField } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/RuleNumberField';
import { Locale } from '~/lib/i18n/Locale';
import { TypedNumberShape } from '~/lib/i18n/typedNumber';

import { withMessages } from '../../../stubs/withMessages';
import { typeInto } from '../../components/formDialog';
import { appendTo, pasteOver, typeOver } from '../../components/numberTyping';

const { Dutch, English } = Locale;

function RuleHarness({ start }: { readonly start: number }) {
    const [value, setValue] = useState(start);
    return (
        <>
            <RuleNumberField
                id="amount"
                label="Amount"
                onValid={setValue}
                rule={{ max: 1_000_000, min: 0 }}
                value={value}
            />
            <output>{value}</output>
        </>
    );
}

describe('CheckedField reading', () => {
    let container: HTMLDivElement;
    let root: Root;
    let read = '';

    function Harness({
        shape,
        start,
    }: {
        readonly shape?: TypedNumberShape;
        readonly start: string;
    }) {
        const [text, setText] = useState(start);
        return (
            <CheckedField
                id="amount"
                label="Amount"
                onTextChange={(next) => {
                    read = next;
                    setText(next);
                }}
                shape={shape}
                text={text}
            />
        );
    }

    function field(
        locale: Locale,
        start: string,
        shape = TypedNumberShape.Single,
    ): HTMLInputElement {
        read = start;
        act(() => {
            root.render(
                withMessages(locale, <Harness shape={shape} start={start} />),
            );
        });
        act(() => input().focus());
        return input();
    }

    function input(): HTMLInputElement {
        const element = container.querySelector('input');
        if (element === null) throw new Error('no field input');
        return element;
    }

    function leaveAndReturn(): void {
        act(() => input().focus());
        act(() => input().blur());
        act(() => input().focus());
    }

    function showRule(value: number): void {
        act(() => {
            root.render(
                withMessages(
                    English,
                    <RuleNumberField
                        id="amount"
                        label="Amount"
                        onValid={() => undefined}
                        rule={{ max: 100, min: 1 }}
                        value={value}
                    />,
                ),
            );
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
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
        [Dutch, '1250', 1250],
        [Dutch, '1.250', 1250],
        [Dutch, '12,5', 12.5],
        [Dutch, '12.5', 12.5],
        [Dutch, '0.5', 0.5],
        [Dutch, '0,5', 0.5],
        [Dutch, ',5', 0.5],
        [Dutch, '49876.50', 49_876.5],
        [Dutch, '49.876,50', 49_876.5],
        [Dutch, '1.250.000', 1_250_000],
        [English, '1250', 1250],
        [English, '1.250', 1.25],
        [English, '1,250', 1250],
        [English, '12,5', 12.5],
        [English, '12.5', 12.5],
        [English, '0.5', 0.5],
        [English, '0,5', 0.5],
        [English, '49876.50', 49_876.5],
        [English, '49,876.50', 49_876.5],
        [English, '1,250,000', 1_250_000],
    ])(
        'reads %s %s typed character by character, in an empty and in a filled field, and when pasted',
        (locale, typed, value) => {
            for (const start of ['', '4', '50000', '1250.5']) {
                typeOver(field(locale, start), typed);
                expect(Number(read)).toBe(value);
                expect(input().value).toBe(typed);
                act(() => root.render(null));
                pasteOver(field(locale, start), typed);
                expect(Number(read)).toBe(value);
                expect(input().value).toBe(typed);
                act(() => root.render(null));
            }
        },
    );

    it.each([
        [Dutch, '450', '.5', 450.5],
        [Dutch, '450', ',5', 450.5],
        [Dutch, '4', '.5', 4.5],
        [Dutch, '50000', '1', 500_001],
        [Dutch, '50000', '12', 5_000_012],
        [Dutch, '50000', ',25', 50_000.25],
        [Dutch, '50000.5', '1', 50_000.51],
        [Dutch, '50000', '.5', 50_000.5],
        [Dutch, '1250', '.50', 1250.5],
        [English, '450', ',5', 450.5],
        [English, '450', '.5', 450.5],
        [English, '7', ',5', 7.5],
        [English, '50000', '1', 500_001],
        [English, '50000', '.25', 50_000.25],
        [English, '50000', ',5', 50_000.5],
        [English, '1250', ',50', 1250.5],
    ])(
        'reads %s %s with %s added at the end',
        (locale, start, added, value) => {
            const element = field(locale, start);
            appendTo(element, added);
            expect(Number(read)).toBe(value);
        },
    );

    it.each([
        [Dutch, '1250', '1.250', '1250'],
        [Dutch, '49876.5', '49.876,5', '49876,5'],
        [English, '1250', '1,250', '1250'],
        [English, '49876.5', '49,876.5', '49876.5'],
    ])(
        'shows %s %s as %s, and as %s while it is edited',
        (locale, start, grouped, plain) => {
            const element = field(locale, start);
            expect(element.value).toBe(plain);
            expect([element.selectionStart, element.selectionEnd]).toEqual([
                0,
                plain.length,
            ]);
            act(() => element.blur());
            expect(element.value).toBe(grouped);
            expect(read).toBe(start);
        },
    );

    it('keeps the place of a click instead of selecting everything', () => {
        const element = field(Dutch, '1250');
        act(() => element.blur());
        element.setSelectionRange(1, 1);
        act(() => {
            element.dispatchEvent(new Event('pointerdown', { bubbles: true }));
            element.focus();
        });
        expect(element.value).toBe('1250');
        expect(element.selectionStart).toBe(element.selectionEnd);
    });

    it.each([
        [Dutch, '1250', '12', 12],
        [Dutch, '1250', '1.2', 1.2],
        [Dutch, '1250', '1.25', 1.25],
        [Dutch, '12500', '12.50', 12.5],
        [Dutch, '12500', '12.5', 12.5],
        [Dutch, '50000', '5000', 5000],
        [Dutch, '50000', '50.00', 50],
        [English, '1250', '1,2', 1.2],
        [English, '1250', '1,25', 1.25],
        [English, '12500', '12,50', 12.5],
        [English, '12500', '12,5', 12.5],
        [English, '50000', '5000', 5000],
    ])(
        'reads %s %s replaced by %s without a paste event as it stands there',
        (locale, start, typed, value) => {
            typeInto(field(locale, start), typed);
            expect(Number(read)).toBe(value);
        },
    );

    it.each([
        [Dutch, '50000', '49876.50', 49_876.5],
        [Dutch, '50000', '50.5', 50.5],
        [Dutch, '50000', '50.00', 50],
        [Dutch, '50000', '50.0001', 50.0001],
        [Dutch, '12500', '12.25', 12.25],
        [Dutch, '7.5', '8.25', 8.25],
        [Dutch, '25', '2.5', 2.5],
        [Dutch, '1', '0.5', 0.5],
        [English, '1250', '17,5', 17.5],
        [English, '1250', '1,5', 1.5],
        [English, '50000', '50,00', 50],
        [English, '25', '2,5', 2.5],
        [English, '1', '0,5', 0.5],
    ])(
        'reads %s %s replaced by a pasted %s as pasted',
        (locale, start, pasted, value) => {
            const element = field(locale, start);
            pasteOver(element, pasted);
            expect(Number(read)).toBe(value);
        },
    );

    it.each([
        [Dutch, '50000', '49876.50', 49_876.5],
        [Dutch, '12500', '8.25', 8.25],
        [English, '1250', '17,5', 17.5],
    ])(
        'reads %s %s changed to %s in one go without a paste event',
        (locale, start, typed, value) => {
            typeInto(field(locale, start), typed);
            expect(Number(read)).toBe(value);
        },
    );

    it.each([
        [Dutch, '1.250', '0'],
        [Dutch, '1.250', '5'],
        [Dutch, '1.250', '.5'],
        [English, '1,250', '0'],
        [English, '1,250', ',5'],
    ])(
        'refuses %s %s typed by hand with %s added, also after leaving the field',
        (locale, typed, added) => {
            const element = field(locale, '');
            typeOver(element, typed);
            expect(Number(read)).toBe(1250);
            appendTo(element, added);
            expect(Number(read)).toBeNaN();
            leaveAndReturn();
            expect(element.value).toBe(`${typed}${added}`);
            appendTo(element, '5');
            expect(Number(read)).toBeNaN();
            typeInto(element, typed);
            expect(Number(read)).toBe(1250);
        },
    );

    it('refuses English text that groups after a zero', () => {
        typeInto(field(English, ''), '0,125');
        expect(Number(read)).toBeNaN();
    });

    it.each([
        [Dutch, '4', '.5', '4,5'],
        [Dutch, '49876', '.5', '49.876,5'],
        [English, '4', ',5', '4.5'],
        [English, '1250', '.5', '1,250.5'],
    ])(
        'shows %s %s with %s added after leaving the field as %s',
        (locale, start, added, grouped) => {
            const element = field(locale, start);
            appendTo(element, added);
            act(() => element.blur());
            expect(element.value).toBe(grouped);
            expect(Number(read)).toBe(Number(`${start}.5`));
        },
    );

    it.each([
        [English, '0,050', [0, 50]],
        [English, '5,000', [5000]],
        [English, '1,250,000', [1_250_000]],
        [English, '1, 2,3', [1, 2, 3]],
        [English, '5,10,20', [5, 10, 20]],
        [Dutch, '5.000; 10.000', [5000, 10_000]],
        [Dutch, '5.000; 10.0000', [NaN]],
    ])('reads the %s list %s as %j', (locale, typed, values) => {
        typeInto(field(locale, '', TypedNumberShape.List), typed);
        expect(read.split(',').map(Number)).toEqual(values);
    });

    it.each([
        [Dutch, 450, '.5', 450.5],
        [Dutch, 50_000, '.5', 50_000.5],
        [Dutch, 50_000, 'x', 50_000],
        [English, 450, ',5', 450.5],
    ])(
        'gives a %s rule field with %s and %s added the value %s',
        (locale, start, added, value) => {
            act(() => {
                root.render(
                    withMessages(locale, <RuleHarness start={start} />),
                );
            });
            act(() => input().focus());
            appendTo(input(), added);
            expect(container.querySelector('output')?.textContent).toBe(
                String(value),
            );
            expect(input().getAttribute('aria-invalid')).toBe(
                value === start ? 'true' : null,
            );
        },
    );

    it('does not bring a refused text back when an earlier value returns', () => {
        showRule(25);
        typeInto(input(), '');
        expect(input().getAttribute('aria-invalid')).toBe('true');
        showRule(10);
        showRule(25);
        expect(input().value).toBe('25');
        expect(input().getAttribute('aria-invalid')).toBeNull();
    });
});
