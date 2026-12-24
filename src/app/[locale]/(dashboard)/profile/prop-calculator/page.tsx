import { type Metadata } from 'next';

import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { ScopedMessages } from '~/components/ScopedMessages';
import { serverText } from '~/lib/i18n/serverText';

import { HubAccountsTeaser } from './_components/hub/HubAccountsTeaser';
import { HubRecentTools } from './_components/hub/HubRecentTools';
import { HubToolCards } from './_components/HubToolCards';
import { buildHubMetadata } from './_components/pageMetadata';

export function generateMetadata(): Promise<Metadata> {
    return buildHubMetadata();
}

export default async function PropertyCalculatorPage() {
    const { t } = await serverText('propToolPages.hub');
    return (
        <ScopedMessages
            namespaces={[
                'propAccountDetail',
                'propAccounts',
                'propEngine',
                'propOverview',
                'propToolPages',
                'propTools',
            ]}
        >
            <PageTransition>
                <div className="app-prop-calculator">
                    <PageHeader lead={t('lead')} title={t('title')} />

                    <HubRecentTools />
                    <HubToolCards />
                    <HubAccountsTeaser />
                </div>
            </PageTransition>
        </ScopedMessages>
    );
}
