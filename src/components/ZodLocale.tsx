'use client';

import { useLocale } from 'next-intl';
import { useEffect } from 'react';
import { config } from 'zod';
import { en, nl } from 'zod/locales';

import { Locale } from '~/lib/i18n/Locale';

const ZOD_LOCALES = { [Locale.Dutch]: nl, [Locale.English]: en };

export function ZodLocale() {
    const locale = useLocale();
    useEffect(() => {
        config(ZOD_LOCALES[locale]());
    }, [locale]);
    return null;
}
