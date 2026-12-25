import { globSync, readFileSync } from 'node:fs';
import { act, useEffect, useRef, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MoneyInput, TypedNumberInput } from '~/components/TypedNumberInput';
import { Locale } from '~/lib/i18n/Locale';

import { withMessages } from '../../stubs/withMessages';
import { typeInto } from './formDialog';

const INPUT_TAG = /<Input\b(?:(?!\/>)[\s\S])*\/>/gu;
const NUMBER_KEYBOARD = /inputMode="(?:decimal|numeric)"|inputMode=\{/u;
const LOCALIZED_ELSEWHERE = new Set([
    'src/app/[locale]/(dashboard)/profile/prop-calculator/_components/CheckedField.tsx',
    'src/app/[locale]/(dashboard)/profile/prop-calculator/_components/LadderLabPanel.tsx',
    'src/components/TypedNumberInput.tsx',
]);

function FocusedAmount({
    onChange,
}: {
    readonly onChange: (value: string) => void;
}) {
    const input = useRef<HTMLInputElement>(null);
    useEffect(() => {
        input.current?.focus();
    }, []);
    return (
        <TypedNumberInput
            isGrouped
            onChange={onChange}
            ref={input}
            value="1200"
        />
    );
}

function Harness({ onValue }: { readonly onValue: (value: string) => void }) {
    const [value, setValue] = useState('1.125');
    return (
        <>
            <TypedNumberInput
                onChange={(next) => {
                    setValue(next);
                    onValue(next);
                }}
                value={value}
            />
            <button
                onClick={() => {
                    setValue('2.375');
                }}
                type="button"
            />
            <MoneyInput
                aria-label="money"
                onChange={() => undefined}
                value=""
            />
        </>
    );
}

function hasRawNumberText(source: string): boolean {
    return (source.match(INPUT_TAG) ?? []).some(
        (tag) => NUMBER_KEYBOARD.test(tag) && !tag.includes('type="number"'),
    );
}

describe('TypedNumberInput', () => {
    let container: HTMLDivElement;
    let root: Root;
    const onValue = vi.fn();

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        onValue.mockReset();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    function render(locale: Locale): HTMLInputElement {
        act(() => {
            root.render(withMessages(locale, <Harness onValue={onValue} />));
        });
        const input = container.querySelector('input');
        if (input === null) throw new Error('no input');
        return input;
    }

    function setFromOutside() {
        act(() => {
            container.querySelector('button')?.click();
        });
    }

    it('writes prefilled and later set values in Dutch and reports canonical text', () => {
        const input = render(Locale.Dutch);
        expect(input.value).toBe('1,125');
        typeInto(input, '1.125');
        expect(onValue).toHaveBeenLastCalledWith('1125');
        expect(input.value).toBe('1.125');
        setFromOutside();
        expect(input.value).toBe('2,375');
        typeInto(input, '1,2,3');
        expect(input.value).toBe('1,2,3');
        expect(
            container.querySelector<HTMLInputElement>('[aria-label="money"]')
                ?.placeholder,
        ).toBe('0,00');
    });

    it('leaves the English text untouched both ways', () => {
        const input = render(Locale.English);
        expect(input.value).toBe('1.125');
        for (const text of ['1,125', ' 7.5', '1,2,3', '']) {
            typeInto(input, text);
            expect(onValue).toHaveBeenLastCalledWith(text);
            expect(input.value).toBe(text);
        }
        setFromOutside();
        expect(input.value).toBe('2.375');
    });

    it('keeps a grouped amount selected when the keyboard enters the field', () => {
        act(() => {
            root.render(
                withMessages(
                    Locale.Dutch,
                    <TypedNumberInput
                        isGrouped
                        onChange={onValue}
                        value="1200"
                    />,
                ),
            );
        });
        const input = container.querySelector('input');
        if (input === null) throw new Error('no input');
        expect(input.value).toBe('1.200');
        act(() => {
            input.focus();
        });
        expect(input.value).toBe('1200');
        expect([input.selectionStart, input.selectionEnd]).toEqual([0, 4]);
    });

    it('selects a grouped amount that gets focus from an effect', () => {
        act(() => {
            root.render(
                withMessages(
                    Locale.English,
                    <FocusedAmount onChange={onValue} />,
                ),
            );
        });
        const input = container.querySelector('input');
        expect(input?.value).toBe('1200');
        expect([input?.selectionStart, input?.selectionEnd]).toEqual([0, 4]);
    });

    it('is used by every free-text number field', () => {
        const offenders = globSync('src/**/*.tsx').filter(
            (file) =>
                !LOCALIZED_ELSEWHERE.has(file) &&
                hasRawNumberText(readFileSync(file, 'utf8')),
        );
        expect(offenders).toEqual([]);
    });
});
