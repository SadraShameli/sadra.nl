'use client';

import { useTranslations } from 'next-intl';

import {
    SectionError,
    type SectionErrorProperties,
} from '~/components/SectionError';

export default function ResumeError(properties: SectionErrorProperties) {
    const t = useTranslations('resume.page');
    return <SectionError {...properties} section={t('section')} />;
}
