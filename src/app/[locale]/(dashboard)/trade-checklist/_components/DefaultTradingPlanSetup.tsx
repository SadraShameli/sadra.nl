'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useTransition } from 'react';

import { InfoNote } from '~/components/InfoNote';
import { createDefaultTradingPlan } from '~/lib/trading/actions';

export function DefaultTradingPlanSetup() {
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
        <div className="min-h-144">
            <InfoNote
                aria-busy="true"
                className="app-trade-checklist__default-plan-setup"
                role="status"
            >
                {t('history.settingUp')}
            </InfoNote>
        </div>
    );
}
