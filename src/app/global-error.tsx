'use client';

import '~/styles/styles.css';
import { MeshBackground } from '~/components/MeshBackground';
import { Candle } from '~/components/objects';
import {
    ErrorScreen,
    type SectionErrorProperties,
} from '~/components/SectionError';
import { SiteThemeProvider } from '~/components/SiteThemeProvider';
import { bodoniModa, hankenGrotesk, jetBrainsMono } from '~/fonts';
import { cn } from '~/lib/utilities';

const GLOBAL_ERROR_TITLE = 'Something went wrong';

export default function GlobalError({ error, retry }: SectionErrorProperties) {
    return (
        <html
            className={cn(
                'antialiased',
                bodoniModa.variable,
                hankenGrotesk.variable,
                jetBrainsMono.variable,
            )}
            lang="en"
            suppressHydrationWarning
        >
            <body
                className={cn(
                    'app-global-error',
                    'flex min-h-screen flex-col bg-background text-foreground',
                )}
            >
                <title>{GLOBAL_ERROR_TITLE}</title>
                <SiteThemeProvider>
                    <MeshBackground />
                    <ErrorScreen
                        error={error}
                        heading={{
                            before: 'Something went',
                            emphasis: 'wrong.',
                        }}
                        lead="The site hit an unexpected error. Your data is safe. Try again, and if it keeps happening, come back in a few minutes."
                        object={Candle}
                        retry={retry}
                    />
                </SiteThemeProvider>
            </body>
        </html>
    );
}
