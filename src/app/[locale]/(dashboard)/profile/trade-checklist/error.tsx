'use client';

import { useTranslations } from 'next-intl';

import {
    SectionError,
    type SectionErrorProperties,
    SectionErrorScope,
} from '~/components/SectionError';

export default function TradeChecklistError(
    properties: SectionErrorProperties,
) {
    const t = useTranslations('tradeChecklist');
    return (
        <SectionError
            {...properties}
            scope={SectionErrorScope.Dashboard}
            section={t('pages.section')}
        />
    );
}
