'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { LabelWithInfo } from '~/components/LabelWithInfo';
import { LoadNotice } from '~/components/LoadedContent';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { useTRPC } from '~/trpc/react';

import { useActiveCredentials } from './useActiveCredentials';

const SENTINEL_NONE = '__none__';

export function CounterpartNameSelect({
    label,
    onChange,
    value,
}: {
    label: string;
    onChange: (value?: string) => void;
    value: unknown;
}) {
    const t = useTranslations('accounting.connections.counterpart');
    const loads = useTranslations('accounting.labels.loads');
    const api = useTRPC();
    const { accounting, connections } = useActiveCredentials();
    const credentialId = accounting?.id ?? '';
    const rulesQ = useQuery(
        api.accounting.rules.list.queryOptions(
            { credentialId },
            { enabled: !!credentialId },
        ),
    );
    const names = useMemo(
        () =>
            [...new Set((rulesQ.data ?? []).map((r) => r.display))].toSorted(
                (a, b) => a.localeCompare(b),
            ),
        [rulesQ.data],
    );
    const stringValue = typeof value === 'string' ? value : '';
    const choices = useMemo(
        () =>
            stringValue === '' || names.includes(stringValue)
                ? names
                : [stringValue, ...names],
        [names, stringValue],
    );
    const selectedValue = stringValue === '' ? SENTINEL_NONE : stringValue;

    return (
        <div className="flex flex-col gap-2">
            <LabelWithInfo info={t('info')} label={label} />
            <LoadNotice noun={loads('connections')} query={connections} />
            <LoadNotice noun={loads('rules')} query={rulesQ} />
            <Select
                onValueChange={(v) =>
                    onChange(v === SENTINEL_NONE ? undefined : v)
                }
                value={selectedValue}
            >
                <SelectTrigger>
                    <SelectValue placeholder={t('none')}>
                        {selectedValue === SENTINEL_NONE
                            ? t('none')
                            : choices.find((name) => name === selectedValue)}
                    </SelectValue>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value={SENTINEL_NONE}>{t('none')}</SelectItem>
                    {choices.map((name) => (
                        <SelectItem key={name} value={name}>
                            {name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
