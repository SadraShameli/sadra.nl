'use client';

import '~/styles/styles.css';
import { NextIntlClientProvider, useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';

import { MeshBackground } from '~/components/MeshBackground';
import { Candle } from '~/components/objects';
import {
    ErrorScreen,
    type SectionErrorProperties,
} from '~/components/SectionError';
import { SiteThemeProvider } from '~/components/SiteThemeProvider';
import { bodoniModa, hankenGrotesk, jetBrainsMono } from '~/fonts';
import { documentLocale } from '~/lib/i18n/documentLocale';
import { DEFAULT_LOCALE, type Locale } from '~/lib/i18n/Locale';
import { shellMessagesIn } from '~/lib/i18n/messages/shell';
import { cn } from '~/lib/utilities';

export default function GlobalError(properties: SectionErrorProperties) {
    const locale = useSyncExternalStore(
        subscribeNever,
        documentLocale,
        defaultLocale,
    );
    return (
        <html
            className={cn(
                'antialiased',
                bodoniModa.variable,
                hankenGrotesk.variable,
                jetBrainsMono.variable,
            )}
            lang={locale}
            suppressHydrationWarning
        >
            <body
                className={cn(
                    'app-global-error',
                    'flex min-h-screen flex-col bg-background text-foreground',
                )}
            >
                <NextIntlClientProvider
                    locale={locale}
                    messages={shellMessagesIn(locale)}
                >
                    <GlobalErrorNotice {...properties} />
                </NextIntlClientProvider>
            </body>
        </html>
    );
}

function defaultLocale(): Locale {
    return DEFAULT_LOCALE;
}

function GlobalErrorNotice({ error, retry }: SectionErrorProperties) {
    const t = useTranslations('common.error');
    return (
        <>
            <title>{t('globalTitle')}</title>
            <SiteThemeProvider>
                <MeshBackground />
                <ErrorScreen
                    error={error}
                    heading={{
                        before: t('globalHeading.before'),
                        emphasis: t('globalHeading.emphasis'),
                    }}
                    lead={t('globalLead')}
                    object={Candle}
                    retry={retry}
                />
            </SiteThemeProvider>
        </>
    );
}

function subscribeNever(): () => void {
    return unsubscribeNothing;
}

function unsubscribeNothing(): void {
    return;
}
