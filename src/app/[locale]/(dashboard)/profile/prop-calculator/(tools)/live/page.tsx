import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pageMetadata';
import { RulebookHold } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/RulebookHold';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';

import { LiveView } from './LiveView';

export function generateMetadata(): Promise<Metadata> {
    return buildToolMetadata(ToolId.Live);
}

export default function LivePage() {
    return (
        <PageTransition>
            <RulebookHold>
                <LiveView />
            </RulebookHold>
        </PageTransition>
    );
}
