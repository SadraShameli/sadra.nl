'use client';

import { useTranslations } from 'next-intl';

import {
    SectionError,
    type SectionErrorProperties,
} from '~/components/SectionError';

export default function PropCalculatorError(
    properties: SectionErrorProperties,
) {
    const t = useTranslations('common.error');
    return <SectionError {...properties} section={t('propCalculator')} />;
}
