'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { toast } from 'sonner';

import { type PostingCounts } from './useRunPosting';

export function useSentToast(): (sent: PostingCounts) => void {
    const t = useTranslations('accounting.runs.push');
    return useCallback(
        (sent) => {
            if (sent.failed > 0 || sent.unconfirmed > 0) {
                toast.warning(t('partly', { ...sent }));
            } else if (sent.posted > 0) {
                toast.success(t('done', { posted: sent.posted }));
            }
        },
        [t],
    );
}
