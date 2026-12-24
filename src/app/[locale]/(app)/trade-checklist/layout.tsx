import { type Instant } from 'next';

import { RouteSubnavLayout } from '~/app/[locale]/(app)/_components/RouteSubnav';
import { ScopedMessages } from '~/components/ScopedMessages';

import { TRADE_CHECKLIST_NAV } from './_components/tradeChecklistNav';

export const instant: Instant = true;

export default function TradeChecklistLayout({
    children,
}: LayoutProps<'/[locale]/trade-checklist'>) {
    return (
        <ScopedMessages namespaces={['tradeChecklist']}>
            <RouteSubnavLayout
                className="app-trade-checklist__subnav"
                containerClassName="app-trade-checklist"
                items={TRADE_CHECKLIST_NAV}
            >
                {children}
            </RouteSubnavLayout>
        </ScopedMessages>
    );
}
