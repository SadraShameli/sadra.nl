import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pageMetadata';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';

import { PlannerView } from './PlannerView';

export function generateMetadata(): Promise<Metadata> {
    return buildToolMetadata(ToolId.Planner);
}

export default function PlannerPage() {
    return (
        <PageTransition>
            <PlannerView />
        </PageTransition>
    );
}
