'use client';

import { useTranslations } from 'next-intl';

import {
    SectionError,
    type SectionErrorProperties,
    SectionErrorScope,
} from '~/components/SectionError';

export default function ResumeError(properties: SectionErrorProperties) {
    const t = useTranslations('resume.page');
    return (
        <SectionError
            {...properties}
            scope={SectionErrorScope.Dashboard}
            section={t('section')}
        />
    );
}
