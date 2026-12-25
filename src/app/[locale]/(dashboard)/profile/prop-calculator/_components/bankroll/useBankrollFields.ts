'use client';

import { useMemo, useState } from 'react';

import {
    type BankrollFieldId,
    bankrollQuery,
    type BankrollTexts,
    bankrollTextsFrom,
    type BankrollValues,
    bankrollValuesOf,
    isBankrollTextRefused,
} from './bankrollFields';

export interface BankrollFields {
    readonly change: (id: BankrollFieldId, text: string) => void;
    readonly hasRefused: (ids: readonly BankrollFieldId[]) => boolean;
    readonly query: string;
    readonly texts: BankrollTexts;
    readonly values: BankrollValues;
}

export function useBankrollFields(search: string): BankrollFields {
    const [texts, setTexts] = useState(() =>
        bankrollTextsFrom(new URLSearchParams(search)),
    );
    return useMemo(
        () => ({
            change: (id, text) => {
                setTexts((current) => ({ ...current, [id]: text }));
            },
            hasRefused: (ids) =>
                ids.some((id) => isBankrollTextRefused(texts, id)),
            query: bankrollQuery(texts),
            texts,
            values: bankrollValuesOf(texts),
        }),
        [texts],
    );
}
