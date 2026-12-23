'use client';

import { useTranslations } from 'next-intl';

import {
    SectionError,
    type SectionErrorProperties,
} from '~/components/SectionError';

export default function AuthError(properties: SectionErrorProperties) {
    const t = useTranslations('auth');
    return <SectionError {...properties} section={t('errorSection')} />;
}
