'use client';

import { useMemo } from 'react';

import { useIsClient } from '~/components/useIsClient';

export function useToday(): Date | undefined {
    const isClient = useIsClient();
    return useMemo(() => (isClient ? new Date() : undefined), [isClient]);
}
