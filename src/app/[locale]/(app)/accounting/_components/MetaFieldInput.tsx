'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';

import type { CredentialMetaField } from '~/lib/accounting/credentials/index';

import { LabelWithInfo } from '~/components/LabelWithInfo';
import { SwitchCard } from '~/components/ToggleCard';
import { FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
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
            <SwitchCard
                checked={isChecked}
                description={description}
                id={fieldId}
                label={label}
                onCheckedChange={onChange}
            />
        );
    }

    const stringValue =
        typeof value === 'string' || typeof value === 'number'
            ? String(value)
            : '';

    return (
        <div className="flex flex-col gap-2">
            <LabelWithInfo htmlFor={fieldId} info={description} label={label} />
            <Input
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
                required={field.required}
                type={field.type === MetaFieldType.Number ? 'number' : 'text'}
                value={stringValue}
            />
            <FieldError>{error}</FieldError>
        </div>
    );
}
