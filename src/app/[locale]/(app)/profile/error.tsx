'use client';

import { useTranslations } from 'next-intl';

import {
    SectionError,
    type SectionErrorProperties,
} from '~/components/SectionError';

export default function ProfileError(properties: SectionErrorProperties) {
    const t = useTranslations('profile.page');
    return <SectionError {...properties} section={t('section')} />;
}
