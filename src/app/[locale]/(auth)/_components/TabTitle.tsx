'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { tabTitle } from '~/lib/site/tabTitle';

import { type AuthHeadingId } from './AuthCard';

export function TabTitle({ heading }: { readonly heading: AuthHeadingId }) {
    const t = useTranslations('auth.headings');
    const title = tabTitle(
        `${t(`${heading}.before`)} ${t(`${heading}.emphasis`)}`,
    );

    useEffect(() => {
        const before = document.title;
        document.title = title;
        return () => {
            if (document.title === title) document.title = before;
        };
    }, [title]);

    return null;
}
