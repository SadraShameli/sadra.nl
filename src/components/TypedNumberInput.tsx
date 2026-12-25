'use client';

import { useLocale } from 'next-intl';
import { type ComponentProps, useLayoutEffect, useRef, useState } from 'react';

import { Input } from '~/components/ui/input';
import {
    groupTypedNumber,
    readTypedNumber,
    TypedNumberShape,
    TypedNumberUnit,
    typedNumberValue,
    writeTypedNumber,
} from '~/lib/i18n/typedNumber';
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
    emptyValue = NaN,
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
    const [typed, setTyped] = useState('');
    const valueOf = (text: string) =>
        text.trim() === ''
            ? emptyValue
            : typedNumberValue(locale, text) / scale;
    return (
        <Input
            autoComplete="off"
            inputMode="decimal"
            {...properties}
            onChange={(event) => {
                setTyped(event.target.value);
                onChange(valueOf(event.target.value));
            }}
            type="text"
            value={
                Object.is(valueOf(typed), value)
                    ? typed
                    : writeTypedNumber(locale, digitsOf(value, scale))
            }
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
    const [typed, setTyped] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const isPressed = useRef(false);
    const fieldToSelect = useRef<HTMLInputElement | null>(null);
    useLayoutEffect(() => {
        if (!isFocused) return;
        fieldToSelect.current?.select();
        fieldToSelect.current = null;
    }, [isFocused]);
    const written =
        readTypedNumber(locale, typed, shape) === value
            ? typed
            : writeTypedNumber(locale, value, shape);
    const input = (
        <Input
            {...properties}
            className={cn(
                unit !== undefined && UNIT_ROOM_CLASS[unit],
                className,
            )}
            onBlur={(event) => {
                isPressed.current = false;
                setIsFocused(false);
                onBlur?.(event);
            }}
            onChange={(event) => {
                setTyped(event.target.value);
                onChange(readTypedNumber(locale, event.target.value, shape));
            }}
            onFocus={(event) => {
                setIsFocused(true);
                if (isGrouped && !isPressed.current)
                    fieldToSelect.current = event.currentTarget;
                onFocus?.(event);
            }}
            onPointerDown={(event) => {
                isPressed.current = true;
                onPointerDown?.(event);
            }}
            type="text"
            value={
                isGrouped && !isFocused
                    ? groupTypedNumber(locale, value)
                    : written
            }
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
