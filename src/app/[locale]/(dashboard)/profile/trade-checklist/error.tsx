'use client';

import { useTranslations } from 'next-intl';

import {
    SectionError,
    type SectionErrorProperties,
} from '~/components/SectionError';

export default function TradeChecklistError(
    properties: SectionErrorProperties,
) {
    const t = useTranslations('tradeChecklist');
    return <SectionError {...properties} section={t('pages.section')} />;
}
