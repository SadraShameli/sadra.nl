'use client';

import { useLocale } from 'next-intl';
import { useCallback } from 'react';

import { explicitLocalePath, splitLocale } from './localePath';

export function useMailLinkPath(): (path: string) => string {
    const locale = useLocale();
    return useCallback(
        (path) => explicitLocalePath(splitLocale(path).pathname, locale),
        [locale],
    );
}
