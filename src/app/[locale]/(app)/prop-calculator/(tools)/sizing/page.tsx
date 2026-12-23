import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(app)/prop-calculator/_components/pageMetadata';
import { ToolId } from '~/app/[locale]/(app)/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';

import { SizingView } from './SizingView';

export const metadata: Metadata = buildToolMetadata(ToolId.Sizing);

export default function SizingPage() {
    return (
        <PageTransition>
            <SizingView />
        </PageTransition>
    );
}
