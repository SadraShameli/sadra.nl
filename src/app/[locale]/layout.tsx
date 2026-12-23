import '~/styles/styles.css';

import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { type Metadata, type Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { Suspense } from 'react';

import { AccountLink } from '~/app/[locale]/(app)/_components/AccountLink';
import Footer from '~/app/[locale]/(app)/_components/Footer';
import { INITIAL_HEADER_HEIGHT } from '~/app/[locale]/(app)/_components/headerHeight';
import { MAIN_CONTENT_ID } from '~/app/[locale]/(app)/_components/mainContent';
import Navbar from '~/app/[locale]/(app)/_components/Navbar';
import {
    RootAccountingProduct,
    RootResumeGroup,
} from '~/app/[locale]/(app)/_components/navigation/RootNavigationGroups';
import { NavMenuId } from '~/app/[locale]/(app)/_components/navigation/siteNavigation';
import { SessionAccountLink } from '~/app/[locale]/(app)/_components/SessionAccountLink';
import { MeshBackground } from '~/components/MeshBackground';
import { SiteThemeProvider } from '~/components/SiteThemeProvider';
import { Toaster } from '~/components/ui/sonner';
import { ZodLocale } from '~/components/ZodLocale';
import { bodoniModa, hankenGrotesk, jetBrainsMono } from '~/fonts';
import { type Locale, LOCALES } from '~/lib/i18n/Locale';
import { sharedCatalog } from '~/lib/i18n/messageScope';
import { serverText } from '~/lib/i18n/serverText';
import { siteContent } from '~/lib/site/content';
import { THEME_BACKGROUND_COLOR } from '~/lib/site/themeColor';
import { getPublicSiteOrigin } from '~/lib/site/url';
import { cn } from '~/lib/utilities';
import { TRPCReactProvider } from '~/trpc/react';

export const viewport: Viewport = {
    themeColor: THEME_BACKGROUND_COLOR,
};

const siteOrigin = getPublicSiteOrigin();

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('site.identity');
    const description = t('description', { name: siteContent.manifest.name });
    return {
        description,
        metadataBase: new URL(siteOrigin),
        openGraph: {
            description,
            siteName: siteContent.manifest.name,
            title: siteContent.metaTitle,
            type: 'website',
        },
        title: {
            default: siteContent.metaTitle,
            template: `%s · ${siteContent.metaTitle}`,
        },
        twitter: {
            card: 'summary_large_image',
            description,
            title: siteContent.metaTitle,
        },
    };
}

export function generateStaticParams(): { locale: Locale }[] {
    return LOCALES.map((locale) => ({ locale }));
}

export default async function RootLayout({
    children,
}: LayoutProps<'/[locale]'>) {
    const locale = await getLocale();
    return (
        <html
            className={cn(
                'scroll-smooth antialiased',
                INITIAL_HEADER_HEIGHT,
                bodoniModa.variable,
                hankenGrotesk.variable,
                jetBrainsMono.variable,
            )}
            data-scroll-behavior="smooth"
            lang={locale}
            suppressHydrationWarning
        >
            <body className={cn('app-shell', 'flex min-h-screen flex-col')}>
                <SiteThemeProvider>
                    <MeshBackground />
                    <NextIntlClientProvider
                        locale={locale}
                        messages={sharedCatalog(await getMessages())}
                    >
                        <ZodLocale />
                        <TRPCReactProvider>
                            <Navbar
                                accountLink={
                                    <Suspense
                                        fallback={
                                            <AccountLink signedIn={false} />
                                        }
                                    >
                                        <SessionAccountLink />
                                    </Suspense>
                                }
                                menuExtras={{
                                    [NavMenuId.Portfolio]: (
                                        <Suspense fallback={null}>
                                            <RootResumeGroup />
                                        </Suspense>
                                    ),
                                    [NavMenuId.Tools]: (
                                        <Suspense fallback={null}>
                                            <RootAccountingProduct />
                                        </Suspense>
                                    ),
                                }}
                            />
                            <div
                                className="flex flex-1 flex-col"
                                id={MAIN_CONTENT_ID}
                            >
                                {children}
                            </div>
                            <Footer />
                        </TRPCReactProvider>
                        <Toaster position="bottom-center" />
                    </NextIntlClientProvider>
                </SiteThemeProvider>
                <Analytics />
                <SpeedInsights />
            </body>
        </html>
    );
}
