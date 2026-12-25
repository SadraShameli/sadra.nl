import { type Metadata } from 'next';

import { buildToolMetadata } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pageMetadata';
import { RulebookHold } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/RulebookHold';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { PageTransition } from '~/components/PageTransition';
import { ScopedMessages } from '~/components/ScopedMessages';

import { BankrollView } from './BankrollView';

export default function BankrollPage() {
    return (
        <PageTransition>
            <ScopedMessages namespaces={['propAccountDetail']}>
                <RulebookHold>
                    <BankrollView />
                </RulebookHold>
            </ScopedMessages>
        </PageTransition>
    );
}

export function generateMetadata(): Promise<Metadata> {
    return buildToolMetadata(ToolId.Bankroll);
}
