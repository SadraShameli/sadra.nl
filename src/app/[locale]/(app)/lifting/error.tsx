'use client';

import { useTranslations } from 'next-intl';

import {
    SectionError,
    type SectionErrorProperties,
} from '~/components/SectionError';

export default function LiftingError(properties: SectionErrorProperties) {
    const t = useTranslations('lifting');
    return <SectionError {...properties} section={t('pages.section')} />;
}
