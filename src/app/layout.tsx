import '~/styles/styles.css';

import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { type Metadata, type Viewport } from 'next';

import { MeshBackground } from '~/components/MeshBackground';
import { SiteThemeProvider } from '~/components/SiteThemeProvider';
import { Toaster } from '~/components/ui/sonner';
import { bodoniModa, hankenGrotesk, jetBrainsMono } from '~/fonts';
import { siteContent } from '~/lib/site/content';
import { THEME_BACKGROUND_COLOR } from '~/lib/site/themeColor';
import { getPublicSiteOrigin } from '~/lib/site/url';
import { cn } from '~/lib/utilities';
import { TRPCReactProvider } from '~/trpc/react';

import { INITIAL_HEADER_HEIGHT } from './(app)/_components/headerHeight';

export const viewport: Viewport = {
    themeColor: THEME_BACKGROUND_COLOR,
};

const siteOrigin = getPublicSiteOrigin();

export const metadata: Metadata = {
    description: siteContent.metaDescription,
    metadataBase: new URL(siteOrigin),
    openGraph: {
        description: siteContent.metaDescription,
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
        description: siteContent.metaDescription,
        title: siteContent.metaTitle,
    },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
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
            lang="en"
            suppressHydrationWarning
        >
            <body className={cn('app-shell', 'flex min-h-screen flex-col')}>
                <SiteThemeProvider>
                    <MeshBackground />
                    <TRPCReactProvider>{children}</TRPCReactProvider>
                    <Toaster position="bottom-center" />
                </SiteThemeProvider>
                <Analytics />
                <SpeedInsights />
            </body>
        </html>
    );
}
