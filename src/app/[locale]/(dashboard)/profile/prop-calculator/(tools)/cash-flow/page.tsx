import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pageMetadata';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';

import { CashFlowView } from './CashFlowView';

export default function CashFlowPage() {
    return (
        <PageTransition>
            <CashFlowView />
        </PageTransition>
    );
}

export function generateMetadata(): Promise<Metadata> {
    return buildToolMetadata(ToolId.CashFlow);
}
