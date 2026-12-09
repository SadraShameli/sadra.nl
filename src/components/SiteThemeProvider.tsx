import { ThemeProvider } from 'next-themes';
import { type ReactNode } from 'react';

import { DEFAULT_COLOR_MODE } from '~/lib/theme';

export function SiteThemeProvider({
    children,
}: {
    readonly children: ReactNode;
}) {
    return (
        <ThemeProvider
            attribute="class"
            defaultTheme={DEFAULT_COLOR_MODE}
            disableTransitionOnChange
            enableSystem={false}
        >
            {children}
        </ThemeProvider>
    );
}
