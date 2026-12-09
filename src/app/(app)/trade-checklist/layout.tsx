import { type Instant } from 'next';

import { RouteSubnavLayout } from '~/app/(app)/_components/RouteSubnav';

import { TRADE_CHECKLIST_NAV } from './_components/tradeChecklistNav';

export const instant: Instant = true;

export default function TradeChecklistLayout({
    children,
}: LayoutProps<'/trade-checklist'>) {
    return (
        <RouteSubnavLayout
            className="app-trade-checklist__subnav"
            containerClassName="app-trade-checklist"
            items={TRADE_CHECKLIST_NAV}
        >
            {children}
        </RouteSubnavLayout>
    );
}
