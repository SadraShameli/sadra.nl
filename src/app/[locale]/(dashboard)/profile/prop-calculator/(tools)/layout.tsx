import { type Instant } from 'next';
import { Suspense } from 'react';

import { CalculatorProvider } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import { CalculatorQueryPublisher } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorQueryPublisher';
import { RecentToolRecorder } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/hub/HubRecentTools';
import { LinkParameterNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/LinkParameterNotice';
import { PendingCalculator } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PendingCalculator';
import { ScopedMessages } from '~/components/ScopedMessages';

export const instant: Instant = true;

export default function PropCalculatorToolsLayout({
    children,
}: LayoutProps<'/[locale]/profile/prop-calculator'>) {
    return (
        <ScopedMessages
            namespaces={[
                'propAccounts',
                'propEngine',
                'propToolPages',
                'propTools',
            ]}
        >
            <Suspense
                fallback={
                    <PendingCalculator>
                        <div className="app-prop-calculator">{children}</div>
                    </PendingCalculator>
                }
            >
                <CalculatorProvider>
                    <RecentToolRecorder />
                    <CalculatorQueryPublisher />
                    <div className="app-prop-calculator">
                        <LinkParameterNotice />
                        {children}
                    </div>
                </CalculatorProvider>
            </Suspense>
        </ScopedMessages>
    );
}
