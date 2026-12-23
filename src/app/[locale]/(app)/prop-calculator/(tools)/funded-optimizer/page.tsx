import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(app)/prop-calculator/_components/pageMetadata';
import { ToolId } from '~/app/[locale]/(app)/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';

import { FundedOptimizerView } from './FundedOptimizerView';

export const metadata: Metadata = buildToolMetadata(ToolId.FundedOptimizer);

export default function FundedOptimizerPage() {
    return (
        <PageTransition>
            <FundedOptimizerView />
        </PageTransition>
    );
}
