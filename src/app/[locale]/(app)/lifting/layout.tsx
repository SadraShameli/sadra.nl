import { type Instant } from 'next';

import { RouteSubnavLayout } from '~/app/[locale]/(app)/_components/RouteSubnav';
import { ScopedMessages } from '~/components/ScopedMessages';
import { TooltipProvider } from '~/components/ui/tooltip';

import { LIFTING_NAV } from './_components/liftingNav';

export const instant: Instant = true;

export default function LiftingLayout({
    children,
}: LayoutProps<'/[locale]/lifting'>) {
    return (
        <ScopedMessages namespaces={['lifting']}>
            <TooltipProvider delayDuration={250}>
                <RouteSubnavLayout
                    className="app-lifting__subnav"
                    containerClassName="app-lifting"
                    items={LIFTING_NAV}
                >
                    {children}
                </RouteSubnavLayout>
            </TooltipProvider>
        </ScopedMessages>
    );
}
