import { type Instant } from 'next';

import { ScopedMessages } from '~/components/ScopedMessages';
import { TooltipProvider } from '~/components/ui/tooltip';

export const instant: Instant = true;

export default function LiftingLayout({
    children,
}: LayoutProps<'/[locale]/profile/lifting'>) {
    return (
        <ScopedMessages namespaces={['lifting']}>
            <TooltipProvider delayDuration={250}>
                <div className="app-lifting">{children}</div>
            </TooltipProvider>
        </ScopedMessages>
    );
}
