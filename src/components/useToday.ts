'use client';

import { useMemo } from 'react';

import { useNow } from '~/components/useNow';
import { localIsoDate } from '~/lib/localDate';

export function useToday(): Date | undefined {
    const now = useNow();
    const day = now === null ? null : localIsoDate(now);
    return useMemo(() => (day === null ? undefined : new Date()), [day]);
}
