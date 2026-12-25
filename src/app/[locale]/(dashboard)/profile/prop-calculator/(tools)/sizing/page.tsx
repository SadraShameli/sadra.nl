import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pageMetadata';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';

import { SizingView } from './SizingView';

export function generateMetadata(): Promise<Metadata> {
    return buildToolMetadata(ToolId.Sizing);
}

export default function SizingPage() {
    return (
        <PageTransition>
            <SizingView />
        </PageTransition>
    );
}
