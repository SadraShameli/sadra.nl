'use client';

import { type ReactNode } from 'react';

import { MissingValue } from '~/components/MissingValue';
import { useLocaleFormat } from '~/lib/i18n/useText';

export function ValueOrMissing({
    reason,
    value,
}: {
    readonly reason?: ReactNode;
    readonly value: null | string;
}) {
    const { notApplicable } = useLocaleFormat();
    return value === null || value === notApplicable ? (
        <MissingValue reason={reason} />
    ) : (
        value
    );
}
