'use client';

import { useLocale } from 'next-intl';
import { type ComponentProps, useState } from 'react';

import { Input } from '~/components/ui/input';
import {
    groupTypedNumber,
    TypedNumberShape,
    TypedNumberUnit,
    writeTypedNumber,
} from '~/lib/i18n/typedNumber';
import { useFieldEditing } from '~/lib/i18n/useFieldEditing';
import { useTypedNumberDraft } from '~/lib/i18n/useTypedNumberDraft';
import { cn } from '~/lib/utilities';

const MONEY_PLACEHOLDER = '0.00';
const DISPLAY_SIGNIFICANT_DIGITS = 12;

const UNIT_ROOM_CLASS: Readonly<Record<TypedNumberUnit, string>> = {
    [TypedNumberUnit.Dollar]: 'pl-7',
    [TypedNumberUnit.Percent]: 'pr-8',
    [TypedNumberUnit.ToOne]: 'pr-8',
};

type TypedNumberInputProperties = Omit<
    ComponentProps<typeof Input>,
    'onChange' | 'type' | 'value'
> & {
    readonly isGrouped?: boolean;
    readonly onChange: (canonical: string) => void;
    readonly shape?: TypedNumberShape;
    readonly unit?: TypedNumberUnit;
    readonly value: string;
};

export function MoneyInput({
    placeholder = MONEY_PLACEHOLDER,
    ...properties
}: Omit<TypedNumberInputProperties, 'inputMode' | 'shape'>) {
    const locale = useLocale();
    return (
        <TypedNumberInput
            {...properties}
            inputMode="decimal"
            placeholder={writeTypedNumber(locale, placeholder)}
        />
    );
}

export function NumberInput({
    'aria-invalid': isInvalid,
    emptyValue = NaN,
    onBlur,
    onChange,
    scale = 1,
    value,
    ...properties
}: Omit<ComponentProps<typeof Input>, 'onChange' | 'type' | 'value'> & {
    readonly emptyValue?: number;
    readonly onChange: (value: number) => void;
    readonly scale?: number;
    readonly value: number;
}) {
    const locale = useLocale();
    const { draft, forget, notePaste, readEdit } = useTypedNumberDraft(locale);
    const [valueBefore, setValueBefore] = useState(value);
    const typed = draft?.typed ?? '';
    const draftValue =
        draft === null || typed.trim() === ''
            ? emptyValue
            : draft.value / scale;
    const isAccepted = Object.is(draftValue, value);
    if (!Object.is(valueBefore, value)) {
        setValueBefore(value);
        if (!isAccepted) forget();
    }
    const isUnreadable =
        !isAccepted && draftValue === Infinity && Object.is(valueBefore, value);
    const shown =
        isAccepted || isUnreadable
            ? typed
            : writeTypedNumber(locale, digitsOf(value, scale));
    return (
        <Input
            autoComplete="off"
            inputMode="decimal"
            {...properties}
            aria-invalid={isUnreadable || isInvalid}
            onBlur={(event) => {
                if (isUnreadable) forget();
                onBlur?.(event);
            }}
            onChange={({ target }) => {
                const next = readEdit(target.value, shown, shown);
                onChange(
                    target.value.trim() === ''
                        ? emptyValue
                        : next.value / scale,
                );
            }}
            onPaste={notePaste}
            type="text"
            value={shown}
        />
    );
}

export function TypedNumberInput({
    className,
    isGrouped = false,
    onBlur,
    onChange,
    onFocus,
    onPointerDown,
    shape = TypedNumberShape.Single,
    unit,
    value,
    ...properties
}: TypedNumberInputProperties) {
    const locale = useLocale();
    const { draft, notePaste, readEdit } = useTypedNumberDraft(locale, shape);
    const editing = useFieldEditing();
    const written =
        draft?.canonical === value
            ? draft.typed
            : writeTypedNumber(locale, value, shape);
    const shown =
        isGrouped && !editing.isEditing
            ? groupTypedNumber(locale, value)
            : written;
    const input = (
        <Input
            {...properties}
            className={cn(
                unit !== undefined && UNIT_ROOM_CLASS[unit],
                className,
            )}
            onBlur={(event) => {
                if (isGrouped) editing.end();
                onBlur?.(event);
            }}
            onChange={({ target }) =>
                onChange(readEdit(target.value, shown, value).canonical)
            }
            onFocus={(event) => {
                if (isGrouped) editing.focus(event);
                onFocus?.(event);
            }}
            onPaste={notePaste}
            onPointerDown={(event) => {
                if (isGrouped) editing.press();
                onPointerDown?.(event);
            }}
            type="text"
            value={shown}
        />
    );
    if (unit === undefined) return input;
    return (
        <div className="relative">
            {input}
            <span
                aria-hidden
                className={cn(
                    'pointer-events-none absolute inset-y-0 flex items-center text-base text-ink-muted md:text-sm',
                    unit === TypedNumberUnit.Dollar ? 'left-3' : 'right-3',
                )}
            >
                {unit}
            </span>
        </div>
    );
}

function digitsOf(value: number, scale: number): string {
    return Number.isFinite(value)
        ? String(
              Number((value * scale).toPrecision(DISPLAY_SIGNIFICANT_DIGITS)),
          )
        : '';
}
