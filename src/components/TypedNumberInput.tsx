'use client';

import { useLocale } from 'next-intl';
import { type ComponentProps, useState } from 'react';

import { Input } from '~/components/ui/input';
import {
    readTypedNumber,
    TypedNumberShape,
    writeTypedNumber,
} from '~/lib/i18n/typedNumber';

const MONEY_PLACEHOLDER = '0.00';

type TypedNumberInputProperties = Omit<
    ComponentProps<typeof Input>,
    'onChange' | 'type' | 'value'
> & {
    readonly onChange: (canonical: string) => void;
    readonly shape?: TypedNumberShape;
    readonly value: string;
};

export function MoneyInput(
    properties: Omit<
        TypedNumberInputProperties,
        'inputMode' | 'placeholder' | 'shape'
    >,
) {
    const locale = useLocale();
    return (
        <TypedNumberInput
            {...properties}
            inputMode="decimal"
            placeholder={writeTypedNumber(locale, MONEY_PLACEHOLDER)}
        />
    );
}

export function TypedNumberInput({
    onChange,
    shape = TypedNumberShape.Single,
    value,
    ...properties
}: TypedNumberInputProperties) {
    const locale = useLocale();
    const [typed, setTyped] = useState('');
    return (
        <Input
            {...properties}
            onChange={(event) => {
                setTyped(event.target.value);
                onChange(readTypedNumber(locale, event.target.value, shape));
            }}
            type="text"
            value={
                readTypedNumber(locale, typed, shape) === value
                    ? typed
                    : writeTypedNumber(locale, value, shape)
            }
        />
    );
}
