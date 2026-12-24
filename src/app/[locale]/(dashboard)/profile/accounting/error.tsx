'use client';

import { useTranslations } from 'next-intl';

import {
    SectionError,
    type SectionErrorProperties,
} from '~/components/SectionError';

export default function AccountingError(properties: SectionErrorProperties) {
    const t = useTranslations('accounting.labels');
    return <SectionError {...properties} section={t('section')} />;
}
