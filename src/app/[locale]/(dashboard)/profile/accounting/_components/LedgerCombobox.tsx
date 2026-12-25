'use client';

import { useTranslations } from 'next-intl';

import type { LedgerReference } from '~/lib/accounting/core/types';

import { SearchCombobox, type SearchComboboxField } from './SearchCombobox';

export function LedgerCombobox({
    onChange,
    options,
    value,
    ...field
}: SearchComboboxField & {
    onChange: (ledger: LedgerReference) => void;
    options: LedgerReference[];
    value: LedgerReference | null;
}) {
    const t = useTranslations('accounting.labels.ledgerPicker');
    return (
        <SearchCombobox
            {...field}
            emptyText={t('empty')}
            onChange={onChange}
            options={options}
            placeholder={t('placeholder')}
            searchText={t('search')}
            value={value}
        />
    );
}
