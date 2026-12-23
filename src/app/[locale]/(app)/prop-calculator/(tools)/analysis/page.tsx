import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(app)/prop-calculator/_components/pageMetadata';
import { ToolId } from '~/app/[locale]/(app)/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';

import { AnalysisView } from './AnalysisView';

export const metadata: Metadata = buildToolMetadata(ToolId.Analysis);

export default function AnalysisPage() {
    return (
        <PageTransition>
            <AnalysisView />
        </PageTransition>
    );
}
