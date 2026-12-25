'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { CURRENCY_CODES } from '~/lib/accounting/core/currency';

import { SearchCombobox, type SearchComboboxField } from './SearchCombobox';

const ANY_CURRENCY = '';

export function CurrencyCombobox({
    isAnyAllowed = false,
    onChange,
    value,
    ...field
}: SearchComboboxField & {
    readonly isAnyAllowed?: boolean;
    readonly onChange: (currency: string) => void;
    readonly value: string;
}) {
    const t = useTranslations('accounting.labels.currencyPicker');
    const locale = useLocale();
    const options = useMemo(() => {
        const names = new Intl.DisplayNames(locale, { type: 'currency' });
        return [
            ...(isAnyAllowed ? [{ id: ANY_CURRENCY, label: t('any') }] : []),
            ...CURRENCY_CODES.map((code) => ({
                id: code,
                label: `${code} · ${names.of(code) ?? code}`,
            })),
        ];
    }, [isAnyAllowed, locale, t]);
    return (
        <SearchCombobox
            {...field}
            emptyText={t('empty')}
            onChange={({ id }) => onChange(id)}
            options={options}
            placeholder={t('placeholder')}
            searchText={t('search')}
            value={options.find(({ id }) => id === value) ?? null}
        />
    );
}
