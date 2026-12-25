'use client';

import { useEffect, useEffectEvent } from 'react';

export function useConfirmRecheck(password: string, recheck: () => void): void {
    const recheckConfirm = useEffectEvent(recheck);
    useEffect(() => {
        recheckConfirm();
    }, [password]);
}
