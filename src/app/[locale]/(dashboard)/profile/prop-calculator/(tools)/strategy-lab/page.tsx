import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pageMetadata';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';

import { StrategyLabView } from './StrategyLabView';

export function generateMetadata(): Promise<Metadata> {
    return buildToolMetadata(ToolId.StrategyLab);
}

export default function StrategyLabPage() {
    return (
        <PageTransition>
            <StrategyLabView />
        </PageTransition>
    );
}
