'use client';

import { useEffect } from 'react';

import { useRouter } from '~/lib/i18n/navigation';
import { dateKey } from '~/lib/trading/analytics';

export function useFreshPlanDay(
    now: Date | null,
    shownDay: string | undefined,
): void {
    const router = useRouter();
    const planDay = now === null ? undefined : dateKey(now);
    const isStale =
        shownDay !== undefined && planDay !== undefined && shownDay !== planDay;
    useEffect(() => {
        if (isStale) router.refresh();
    }, [isStale, planDay, router]);
}
