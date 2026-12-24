'use client';

import { useTranslations } from 'next-intl';

import {
    SectionError,
    type SectionErrorProperties,
    SectionErrorScope,
} from '~/components/SectionError';

export default function ProfileError(properties: SectionErrorProperties) {
    const t = useTranslations('profile.shell');
    return (
        <SectionError
            {...properties}
            scope={SectionErrorScope.Dashboard}
            section={t('section')}
        />
    );
}
