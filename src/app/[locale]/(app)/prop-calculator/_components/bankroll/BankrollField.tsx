'use client';

import { useTranslations } from 'next-intl';
import { type ComponentProps, type ReactNode, useState } from 'react';

import { LabelWithInfo } from '~/components/LabelWithInfo';
import { TypedNumberInput } from '~/components/TypedNumberInput';
import { Field, FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { TypedNumberShape } from '~/lib/i18n/typedNumber';

import { type BankrollListIssue } from './bankrollModel';

export enum BankrollFieldKind {
    Decimal = 'decimal',
    Integer = 'integer',
    List = 'list',
}

const KIND_INPUT_PROPS: Readonly<
    Record<
        Exclude<BankrollFieldKind, BankrollFieldKind.List>,
        ComponentProps<typeof Input>
    >
> = {
    [BankrollFieldKind.Decimal]: {
        inputMode: 'decimal',
        step: 'any',
        type: 'number',
    },
    [BankrollFieldKind.Integer]: {
        inputMode: 'numeric',
        step: 1,
        type: 'number',
    },
};

interface BankrollFieldProperties {
    readonly children?: ReactNode;
    readonly describedBy?: string;
    readonly id: string;
    readonly info: ReactNode;
    readonly initial?: null | number;
    readonly isInvalid?: boolean;
    readonly kind?: BankrollFieldKind;
    readonly label: string;
    readonly listIssue?: BankrollListIssue | null;
    readonly onChange: (raw: string) => void;
    readonly placeholder?: string;
}

export function BankrollField({
    children,
    describedBy,
    id,
    info,
    initial = null,
    isInvalid = false,
    kind = BankrollFieldKind.Decimal,
    label,
    listIssue = null,
    onChange,
    placeholder,
}: BankrollFieldProperties) {
    const t = useTranslations('propToolPages.bankroll');
    const [text, setText] = useState(() =>
        initial === null ? '' : String(initial),
    );
    const isMarked = isInvalid || listIssue !== null;
    const change = (raw: string) => {
        setText(raw);
        onChange(raw);
    };
    const shared = {
        'aria-describedby': describedBy,
        'aria-invalid': isMarked || undefined,
        id,
        placeholder: placeholder ?? t('notSet'),
        value: text,
    };
    return (
        <Field data-invalid={isMarked}>
            <LabelWithInfo htmlFor={id} info={info} label={label} />
            {kind === BankrollFieldKind.List ? (
                <TypedNumberInput
                    {...shared}
                    autoComplete="off"
                    onChange={change}
                    shape={TypedNumberShape.List}
                />
            ) : (
                <Input
                    {...KIND_INPUT_PROPS[kind]}
                    {...shared}
                    onChange={(event) => {
                        change(event.target.value);
                    }}
                />
            )}
            {listIssue !== null && (
                <FieldError>{t(`listIssue.${listIssue}`)}</FieldError>
            )}
            {children}
        </Field>
    );
}
