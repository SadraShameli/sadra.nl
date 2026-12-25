import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pageMetadata';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';

import { SimulatorView } from './SimulatorView';

export function generateMetadata(): Promise<Metadata> {
    return buildToolMetadata(ToolId.Simulator);
}

export default function SimulatorPage() {
    return (
        <PageTransition>
            <SimulatorView />
        </PageTransition>
    );
}
