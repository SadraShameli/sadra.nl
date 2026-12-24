import { type Instant } from 'next';

import { ScopedMessages } from '~/components/ScopedMessages';

export const instant: Instant = true;

export default function TradeChecklistLayout({
    children,
}: LayoutProps<'/[locale]/profile/trade-checklist'>) {
    return (
        <ScopedMessages namespaces={['tradeChecklist']}>
            <div className="app-trade-checklist">{children}</div>
        </ScopedMessages>
    );
}
