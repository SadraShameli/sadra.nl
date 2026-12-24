'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo } from 'react';

import { isVatCode } from '~/lib/accounting/providers/eboekhouden/enums';
import { useTRPC } from '~/trpc/react';

export interface TaxCodeOption {
    code: string;
    label: string;
}

export function useTaxCodes(credentialId: string) {
    const vatText = useTranslations('accounting.labels.vatCodes');
    const api = useTRPC();
    const query = useQuery(
        api.accounting.taxCodes.list.queryOptions(
            { credentialId },
            { enabled: !!credentialId },
        ),
    );
    const options = useMemo<TaxCodeOption[]>(
        () =>
            (query.data ?? []).map(({ code, label }) => ({
                code,
                label: isVatCode(code) ? vatText(code) : label,
            })),
        [query.data, vatText],
    );
    const labelByCode = useMemo(() => {
        const map = new Map<string, string>();
        for (const o of options) map.set(o.code, o.label);
        return map;
    }, [options]);
    const labelOf = useCallback(
        (code: string): string =>
            labelByCode.get(code) ?? (isVatCode(code) ? vatText(code) : code),
        [labelByCode, vatText],
    );

    return { isPending: query.isPending, labelOf, options };
}
