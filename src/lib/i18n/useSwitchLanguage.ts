'use client';

import { useLocale } from 'next-intl';

import { useAskBeforeLeavingSite } from '~/components/NavigationBlocker';

import { type Locale } from './Locale';
import { switchLanguage } from './switchLanguage';

export function useSwitchLanguage(): (next: Locale) => void {
    const locale = useLocale();
    const { ask } = useAskBeforeLeavingSite();
    return (next) => {
        if (next !== locale) ask(() => switchLanguage(locale, next));
    };
}
