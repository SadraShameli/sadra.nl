'use client';

import { useTranslations } from 'next-intl';
import { type FieldErrors } from 'react-hook-form';
import { z } from 'zod';

import type { CredentialDescriptor } from '~/lib/accounting/credentials/index';

import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import {
    CredentialKind,
    CredentialRole,
} from '~/lib/accounting/credentials/registry';

import { MetaFieldInput } from './MetaFieldInput';

const SECRET_HINT_ID = 'cred-secret-hint';

interface CredentialErrorFields {
    label?: string;
    meta?: Record<string, unknown>;
    secret?: string;
}

interface Properties {
    credentialId?: string;
    descriptor: CredentialDescriptor;
    descriptors?: readonly CredentialDescriptor[];
    errors?: FieldErrors<CredentialErrorFields>;
    kindEditable?: boolean;
    label: string;
    meta: Record<string, unknown>;
    onKindChange?: (id: CredentialKind) => void;
    onLabelChange: (label: string) => void;
    onMetaChange: (meta: Record<string, unknown>) => void;
    onSecretChange: (secret: string) => void;
    secret: string;
}

export function CredentialFormFields({
    credentialId,
    descriptor,
    descriptors,
    errors,
    kindEditable,
    label,
    meta,
    onKindChange,
    onLabelChange,
    onMetaChange,
    onSecretChange,
    secret,
}: Properties) {
    const t = useTranslations('accounting.connections.form');
    const credentialText = useTranslations(
        'accounting.connections.credentials',
    );
    const roleText = useTranslations(
        'accounting.connections.manager.sectionTitle',
    );
    const isSecretStored = credentialId !== undefined;
    return (
        <>
            <Field>
                <FieldLabel htmlFor="cred-kind">{t('provider')}</FieldLabel>
                {kindEditable === true && descriptors && onKindChange ? (
                    <Select
                        onValueChange={(v) =>
                            onKindChange(z.enum(CredentialKind).parse(v))
                        }
                        value={descriptor.id}
                    >
                        <SelectTrigger id="cred-kind">
                            <SelectValue>{descriptor.label}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {Object.values(CredentialRole).map((role) => (
                                <SelectGroup key={role}>
                                    <SelectLabel>{roleText(role)}</SelectLabel>
                                    {descriptors
                                        .filter((d) => d.role === role)
                                        .map((d) => (
                                            <SelectItem key={d.id} value={d.id}>
                                                {d.label}
                                            </SelectItem>
                                        ))}
                                </SelectGroup>
                            ))}
                        </SelectContent>
                    </Select>
                ) : (
                    <Input disabled id="cred-kind" value={descriptor.label} />
                )}
                {descriptor.descriptionKey !== undefined && (
                    <FieldDescription>
                        {credentialText(descriptor.descriptionKey)}
                    </FieldDescription>
                )}
            </Field>

            <Field data-invalid={errors?.label !== undefined}>
                <FieldLabel htmlFor="cred-label">{t('label')}</FieldLabel>
                <Input
                    aria-invalid={errors?.label !== undefined}
                    autoComplete="off"
                    id="cred-label"
                    onChange={(event) => onLabelChange(event.target.value)}
                    placeholder={t('labelPlaceholder')}
                    value={label}
                />
                <FieldError errors={[errors?.label]} />
            </Field>

            {descriptor.secret && (
                <Field data-invalid={errors?.secret !== undefined}>
                    <FieldLabel htmlFor="cred-secret">
                        {credentialText(descriptor.secret.labelKey)}
                    </FieldLabel>
                    <Input
                        aria-describedby={
                            isSecretStored ? SECRET_HINT_ID : undefined
                        }
                        aria-invalid={errors?.secret !== undefined}
                        autoComplete="new-password"
                        id="cred-secret"
                        onChange={(event) => onSecretChange(event.target.value)}
                        placeholder={
                            isSecretStored
                                ? t('secretSaved')
                                : descriptor.secret.placeholder
                        }
                        type="password"
                        value={secret}
                    />
                    {isSecretStored && (
                        <FieldDescription id={SECRET_HINT_ID}>
                            {t('secretHint')}
                        </FieldDescription>
                    )}
                    <FieldError errors={[errors?.secret]} />
                </Field>
            )}

            {descriptor.metaFields.map((field) => (
                <MetaFieldInput
                    credentialId={credentialId}
                    credentialKind={descriptor.id}
                    error={errors?.meta?.[field.key]?.message}
                    field={field}
                    key={field.key}
                    meta={meta}
                    onChange={(value) => {
                        if (value === undefined) {
                            onMetaChange(
                                Object.fromEntries(
                                    Object.entries(meta).filter(
                                        ([k]) => k !== field.key,
                                    ),
                                ),
                            );
                            return;
                        }
                        onMetaChange({ ...meta, [field.key]: value });
                    }}
                    secret={secret}
                    value={meta[field.key]}
                />
            ))}
        </>
    );
}

export function defaultMetaFor(
    descriptor: CredentialDescriptor,
): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const field of descriptor.metaFields) {
        if (field.defaultValue !== undefined) {
            out[field.key] = field.defaultValue;
        }
    }
    return out;
}
