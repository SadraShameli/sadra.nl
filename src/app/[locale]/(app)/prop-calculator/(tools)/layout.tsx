import { type Instant } from 'next';
import { Suspense } from 'react';

import { CalculatorProvider } from '~/app/[locale]/(app)/prop-calculator/_components/CalculatorProvider';
import { RecentToolRecorder } from '~/app/[locale]/(app)/prop-calculator/_components/hub/HubRecentTools';
import { LinkParameterNotice } from '~/app/[locale]/(app)/prop-calculator/_components/LinkParameterNotice';
import { PropCalculatorSubnav } from '~/app/[locale]/(app)/prop-calculator/_components/PropCalculatorSubnav';
import { ToolsPageSkeleton } from '~/app/[locale]/(app)/prop-calculator/_components/ToolsSkeleton';
import { ScopedMessages } from '~/components/ScopedMessages';

export const instant: Instant = true;

export default function PropCalculatorToolsLayout({
    children,
}: LayoutProps<'/[locale]/prop-calculator'>) {
    return (
        <ScopedMessages
            namespaces={[
                'propAccounts',
                'propEngine',
                'propToolPages',
                'propTools',
            ]}
        >
            <Suspense fallback={<ToolsPageSkeleton />}>
                <CalculatorProvider>
                    <RecentToolRecorder />
                    <PropCalculatorSubnav>
                        <main className="app-prop-calculator container pt-spacing pb-24">
                            <LinkParameterNotice />
                            {children}
                        </main>
                    </PropCalculatorSubnav>
                </CalculatorProvider>
            </Suspense>
        </ScopedMessages>
    );
}
