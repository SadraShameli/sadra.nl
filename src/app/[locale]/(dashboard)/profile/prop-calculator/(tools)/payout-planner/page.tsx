import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pageMetadata';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';
import { ScopedMessages } from '~/components/ScopedMessages';

import { PayoutPlannerView } from './PayoutPlannerView';

export function generateMetadata(): Promise<Metadata> {
    return buildToolMetadata(ToolId.PayoutPlanner);
}

export default function PayoutPlannerPage() {
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountDetail']}>
                <PayoutPlannerView />
            </ScopedMessages>
        </PageTransition>
    );
}
