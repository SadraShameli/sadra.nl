import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pageMetadata';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';

import { LadderLabView } from './LadderLabView';

export function generateMetadata(): Promise<Metadata> {
    return buildToolMetadata(ToolId.LadderLab);
}

export default function LadderLabPage() {
    return (
        <PageTransition>
            <LadderLabView />
        </PageTransition>
    );
}
