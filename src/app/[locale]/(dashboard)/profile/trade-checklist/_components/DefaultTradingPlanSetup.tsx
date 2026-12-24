'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useRef, useTransition } from 'react';

import { createDefaultTradingPlan } from '~/lib/trading/actions';

export function DefaultTradingPlanSetup({
    children,
}: {
    readonly children: ReactNode;
}) {
    const t = useTranslations('tradeChecklist');
    const [, startTransition] = useTransition();
    const requested = useRef(false);

    useEffect(() => {
        if (requested.current) return;
        requested.current = true;
        startTransition(async () => {
            await createDefaultTradingPlan();
        });
    }, []);

    return (
        <>
            <p
                className="app-trade-checklist__default-plan-setup sr-only"
                role="status"
            >
                {t('history.settingUp')}
            </p>
            {children}
        </>
    );
}
