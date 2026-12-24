'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { dateKey } from '~/lib/trading/analytics';

export function useFreshPlanDay(now: Date, shownDay: string | undefined): void {
    const router = useRouter();
    const planDay = dateKey(now);
    const isStale = shownDay !== undefined && shownDay !== planDay;
    useEffect(() => {
        if (isStale) router.refresh();
    }, [isStale, planDay, router]);
}
