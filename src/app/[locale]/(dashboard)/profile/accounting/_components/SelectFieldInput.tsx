'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Download, RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import type { CredentialMetaField } from '~/lib/accounting/credentials/index';

import { Button } from '~/components/ui/button';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { Spinner } from '~/components/ui/spinner';
import { useTRPC } from '~/trpc/react';

interface FieldOption {
    description?: string;
    label: string;
    value: string;
}

interface Properties {
    credentialId?: string;
    credentialKind: string;
    error?: string;
    field: CredentialMetaField;
    meta: Record<string, unknown>;
    onChange: (value?: string) => void;
    secret: string;
    value: unknown;
}

const EMPTY = '';
const SENTINEL_NONE = '__none__';

export function SelectFieldInput({
    credentialId,
    credentialKind,
    error,
    field,
    meta,
    onChange,
    secret,
    value,
}: Properties) {
    const t = useTranslations('accounting.connections.form');
    const credentialText = useTranslations(
        'accounting.connections.credentials',
    );
    const api = useTRPC();
    const fieldId = useId();
    const isUsingStoredSecret =
        secret.length === 0 && credentialId !== undefined;
    const loadMut = useMutation(
        api.accounting.fieldOptions.load.mutationOptions({ gcTime: 0 }),
    );
    const { mutateAsync: loadForCredential } = useMutation(
        api.accounting.fieldOptions.loadForCredential.mutationOptions(),
    );
    const storedQ = useQuery({
        enabled: isUsingStoredSecret,
        gcTime: 0,
        queryFn: async () => {
            const loaded = await loadForCredential({
                credentialId: credentialId ?? '',
                fieldKey: field.key,
                metaOverride: meta,
            });
            return loaded.options;
        },
        queryKey: ['accountingFieldOptions', credentialId, field.key],
        retry: false,
        staleTime: Infinity,
    });
    const [typed, setTyped] = useState<null | {
        kind: string;
        options: readonly FieldOption[];
        secret: string;
    }>(null);
    const typedOptions =
        typed?.secret === secret && typed.kind === credentialKind
            ? typed.options
            : [];
    const options: readonly FieldOption[] = isUsingStoredSecret
        ? (storedQ.data ?? [])
        : typedOptions;
    const isPending = isUsingStoredSecret
        ? storedQ.isFetching
        : loadMut.isPending;
    const loadError = isUsingStoredSecret ? storedQ.error : loadMut.error;

    const stringValue =
        typeof value === 'string' || typeof value === 'number'
            ? String(value)
            : EMPTY;

    const load = async () => {
        if (isUsingStoredSecret) {
            await storedQ.refetch();
            return;
        }
        try {
            const loaded = await loadMut.mutateAsync({
                fieldKey: field.key,
                kind: credentialKind,
                meta,
                secret,
            });
            setTyped({
                kind: credentialKind,
                options: loaded.options,
                secret,
            });
        } catch {}
    };

    const canLoad = (secret.length > 0 || isUsingStoredSecret) && !isPending;
    const hasOptions = options.length > 0;
    const isShowSavedAsOption =
        !hasOptions && stringValue !== EMPTY && stringValue.length > 0;

    const placeholderLabel = hasOptions
        ? t('pickOne')
        : t(
              isShowSavedAsOption
                  ? 'clearSelection'
                  : canLoad || isPending
                    ? 'loadFirst'
                    : 'tokenFirst',
          );
    const choices: readonly FieldOption[] = [
        { label: placeholderLabel, value: SENTINEL_NONE },
        ...(isShowSavedAsOption
            ? [
                  {
                      label: t('currentOption', { value: stringValue }),
                      value: stringValue,
                  },
              ]
            : []),
        ...options,
    ];
    const selectedValue = stringValue === EMPTY ? SENTINEL_NONE : stringValue;

    return (
        <Field data-invalid={error !== undefined}>
            <FieldLabel htmlFor={fieldId}>
                {credentialText(field.labelKey)}
            </FieldLabel>
            <div className="flex items-stretch gap-2 max-md:flex-col md:items-center">
                <Select
                    disabled={!hasOptions && !isShowSavedAsOption}
                    onValueChange={(v) =>
                        onChange(v === SENTINEL_NONE ? undefined : v)
                    }
                    value={selectedValue}
                >
                    <SelectTrigger
                        aria-invalid={error !== undefined}
                        className="md:flex-1"
                        id={fieldId}
                    >
                        <SelectValue placeholder={placeholderLabel}>
                            {
                                choices.find((o) => o.value === selectedValue)
                                    ?.label
                            }
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {choices.map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                                {o.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button
                    aria-label={t('loadField', {
                        field: credentialText(field.labelKey),
                    })}
                    disabled={!canLoad}
                    onClick={(event) => {
                        event.preventDefault();
                        void load();
                    }}
                    type="button"
                    variant="outline"
                >
                    {isPending ? (
                        <Spinner />
                    ) : hasOptions ? (
                        <RefreshCw />
                    ) : (
                        <Download />
                    )}
                    {t(hasOptions ? 'refresh' : 'load')}
                </Button>
            </div>

            <FieldError errors={[{ message: error }, loadError ?? undefined]} />
        </Field>
    );
}
