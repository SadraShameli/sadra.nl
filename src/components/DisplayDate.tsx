'use client';

import { useDisplayDate } from '~/components/useDisplayDateTime';

export function DisplayDate({ value }: { readonly value: Date | string }) {
    return useDisplayDate()(value);
}
