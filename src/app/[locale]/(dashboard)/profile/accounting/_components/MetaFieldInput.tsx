'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';

import type { CredentialMetaField } from '~/lib/accounting/credentials/index';

import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Switch } from '~/components/ui/switch';
import { MetaFieldType } from '~/lib/accounting/credentials/index';

import { SelectFieldInput } from './SelectFieldInput';

interface Properties {
    credentialId?: string;
    credentialKind: string;
    error?: string;
    field: CredentialMetaField;
    meta: Record<string, unknown>;
    onChange: (value?: boolean | number | string) => void;
    secret: string;
    value: unknown;
}

export function MetaFieldInput({
    credentialId,
    credentialKind,
    error,
    field,
    meta,
    onChange,
    secret,
    value,
}: Properties) {
    const fieldId = useId();
    const hintId = useId();
    const t = useTranslations('accounting.connections.credentials');
    const description = field.descriptionKey && t(field.descriptionKey);
    const label = t(field.labelKey);

    if (field.type === MetaFieldType.Select) {
        return (
            <SelectFieldInput
                credentialId={credentialId}
                credentialKind={credentialKind}
                error={error}
                field={field}
                meta={meta}
                onChange={onChange}
                secret={secret}
                value={value}
            />
        );
    }

    if (field.type === MetaFieldType.Boolean) {
        const isChecked = typeof value === 'boolean' && value;
        return (
            <Field orientation="horizontal">
                <Switch
                    aria-describedby={
                        description === undefined ? undefined : hintId
                    }
                    checked={isChecked}
                    id={fieldId}
                    onCheckedChange={onChange}
                />
                <FieldContent>
                    <FieldLabel
                        className="min-h-6 items-center has-data-[state=checked]:bg-transparent"
                        htmlFor={fieldId}
                    >
                        {label}
                    </FieldLabel>
                    {description !== undefined && (
                        <FieldDescription id={hintId}>
                            {description}
                        </FieldDescription>
                    )}
                </FieldContent>
            </Field>
        );
    }

    const stringValue =
        typeof value === 'string' || typeof value === 'number'
            ? String(value)
            : '';

    return (
        <Field data-invalid={error !== undefined}>
            <FieldLabel htmlFor={fieldId} isOptional={field.required !== true}>
                {label}
            </FieldLabel>
            <Input
                aria-describedby={
                    description === undefined ? undefined : hintId
                }
                aria-invalid={error !== undefined}
                id={fieldId}
                onChange={(event) => {
                    const raw = event.target.value;
                    if (raw === '') {
                        onChange();
                        return;
                    }
                    if (field.type === MetaFieldType.Number) {
                        const parsed = Number(raw);
                        if (Number.isFinite(parsed)) onChange(parsed);
                        else onChange();
                        return;
                    }
                    onChange(raw);
                }}
                placeholder={field.placeholder}
                type={field.type === MetaFieldType.Number ? 'number' : 'text'}
                value={stringValue}
            />
            {description !== undefined && (
                <FieldDescription id={hintId}>{description}</FieldDescription>
            )}
            <FieldError>{error}</FieldError>
        </Field>
    );
}
