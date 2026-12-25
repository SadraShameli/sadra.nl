'use client';

import { useTranslations } from 'next-intl';

import {
    SectionError,
    type SectionErrorProperties,
    SectionErrorScope,
} from '~/components/SectionError';

export default function AccountingError(properties: SectionErrorProperties) {
    const t = useTranslations('accounting.labels');
    return (
        <SectionError
            {...properties}
            scope={SectionErrorScope.Dashboard}
            section={t('section')}
        />
    );
}
