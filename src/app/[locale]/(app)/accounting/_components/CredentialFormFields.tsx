'use client';

import { useTranslations } from 'next-intl';
import { type FieldErrors } from 'react-hook-form';
import { z } from 'zod';

import type { CredentialDescriptor } from '~/lib/accounting/credentials/index';

import { LabelWithInfo } from '~/components/LabelWithInfo';
import { FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { CredentialKind } from '~/lib/accounting/credentials/registry';

import { MetaFieldInput } from './MetaFieldInput';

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
    secretRequired?: boolean;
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
    secretRequired = true,
}: Properties) {
    const t = useTranslations('accounting.connections.form');
    const credentialText = useTranslations(
        'accounting.connections.credentials',
    );
    const descriptorLabel = ({ label, role }: CredentialDescriptor) =>
        t('providerOption', { label, role });
    return (
        <>
            <div className="flex flex-col gap-2">
                <LabelWithInfo
                    htmlFor="cred-kind"
                    info={
                        descriptor.descriptionKey &&
                        credentialText(descriptor.descriptionKey)
                    }
                    label={t('provider')}
                />
                {kindEditable === true && descriptors && onKindChange ? (
                    <Select
                        onValueChange={(v) =>
                            onKindChange(z.enum(CredentialKind).parse(v))
                        }
                        value={descriptor.id}
                    >
                        <SelectTrigger id="cred-kind">
                            <SelectValue>
                                {descriptorLabel(descriptor)}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {descriptors.map((d) => (
                                <SelectItem key={d.id} value={d.id}>
                                    {descriptorLabel(d)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ) : (
                    <Input
                        disabled
                        id="cred-kind"
                        value={descriptorLabel(descriptor)}
                    />
                )}
            </div>

            <div className="flex flex-col gap-2">
                <Label htmlFor="cred-label">{t('label')}</Label>
                <Input
                    aria-invalid={errors?.label !== undefined}
                    id="cred-label"
                    onChange={(event) => onLabelChange(event.target.value)}
                    placeholder={t('labelPlaceholder')}
                    required
                    value={label}
                />
                <FieldError errors={[errors?.label]} />
            </div>

            {descriptor.secret && (
                <div className="flex flex-col gap-2">
                    <Label htmlFor="cred-secret">
                        {credentialText(descriptor.secret.labelKey)}
                    </Label>
                    <Input
                        aria-invalid={errors?.secret !== undefined}
                        autoComplete="new-password"
                        id="cred-secret"
                        minLength={
                            !secretRequired && secret.length === 0
                                ? 0
                                : descriptor.secret.minLength
                        }
                        onChange={(event) => onSecretChange(event.target.value)}
                        placeholder={descriptor.secret.placeholder}
                        required={secretRequired}
                        type="password"
                        value={secret}
                    />
                    <FieldError errors={[errors?.secret]} />
                </div>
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
