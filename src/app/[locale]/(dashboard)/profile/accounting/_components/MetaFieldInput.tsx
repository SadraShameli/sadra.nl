'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';

import type { CredentialMetaField } from '~/lib/accounting/credentials/index';

import { NumberInput } from '~/components/TypedNumberInput';
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { MetaFieldType } from '~/lib/accounting/credentials/index';

import { SelectFieldInput } from './SelectFieldInput';
import { SwitchField } from './SwitchField';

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
        return (
            <SwitchField
                checked={value === true}
                description={description}
                label={label}
                onCheckedChange={onChange}
            />
        );
    }

    const shared = {
        'aria-describedby': description === undefined ? undefined : hintId,
        'aria-invalid': error !== undefined,
        id: fieldId,
        placeholder: field.placeholder,
    };

    return (
        <Field data-invalid={error !== undefined}>
            <FieldLabel htmlFor={fieldId} isOptional={field.required !== true}>
                {label}
            </FieldLabel>
            {field.type === MetaFieldType.Number ? (
                <NumberInput
                    {...shared}
                    onChange={(typed) =>
                        onChange(Number.isNaN(typed) ? undefined : typed)
                    }
                    value={typeof value === 'number' ? value : NaN}
                />
            ) : (
                <Input
                    {...shared}
                    onChange={({ target }) =>
                        onChange(target.value === '' ? undefined : target.value)
                    }
                    type="text"
                    value={typeof value === 'string' ? value : ''}
                />
            )}
            {description !== undefined && (
                <FieldDescription id={hintId}>{description}</FieldDescription>
            )}
            <FieldError>{error}</FieldError>
        </Field>
    );
}
