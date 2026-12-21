import { type Instant } from 'next';

import { RouteSubnavLayout } from '~/app/(app)/_components/RouteSubnav';
import { TooltipProvider } from '~/components/ui/tooltip';

import { LIFTING_NAV } from './_components/liftingNav';

export const instant: Instant = true;

export default function LiftingLayout({ children }: LayoutProps<'/lifting'>) {
    return (
        <TooltipProvider delayDuration={250}>
            <RouteSubnavLayout
                className="app-lifting__subnav"
                containerClassName="app-lifting"
                items={LIFTING_NAV}
            >
                {children}
            </RouteSubnavLayout>
        </TooltipProvider>
    );
}
