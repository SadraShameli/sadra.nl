import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pageMetadata';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';

import { FundedOptimizerView } from './FundedOptimizerView';

export default function FundedOptimizerPage() {
    return (
        <PageTransition>
            <FundedOptimizerView />
        </PageTransition>
    );
}

export function generateMetadata(): Promise<Metadata> {
    return buildToolMetadata(ToolId.FundedOptimizer);
}
