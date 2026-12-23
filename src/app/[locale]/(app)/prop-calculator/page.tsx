import { type Metadata } from 'next';

import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { ScopedMessages } from '~/components/ScopedMessages';
import { serverText } from '~/lib/i18n/serverText';
import { siteToolTitle, ToolTicker } from '~/lib/site/content';
import { cn } from '~/lib/utilities';

import { HubAccountsTeaser } from './_components/hub/HubAccountsTeaser';
import { HubRecentTools } from './_components/hub/HubRecentTools';
import { HubToolCards } from './_components/HubToolCards';
import { buildHubMetadata } from './_components/pageMetadata';

export function generateMetadata(): Promise<Metadata> {
    return buildHubMetadata();
}

export default async function PropertyCalculatorPage() {
    const navigation = await serverText('navigation');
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
                <main
                    className={cn(
                        'app-prop-calculator',
                        'container pt-spacing pb-24',
                    )}
                >
                    <PageHeader
                        eyebrow={siteToolTitle(
                            navigation,
                            ToolTicker.PropCalculator,
                        )}
                        lead={t('lead')}
                        title={t('title')}
                    />

                    <HubRecentTools />
                    <HubToolCards />
                    <HubAccountsTeaser />
                </main>
            </PageTransition>
        </ScopedMessages>
    );
}
