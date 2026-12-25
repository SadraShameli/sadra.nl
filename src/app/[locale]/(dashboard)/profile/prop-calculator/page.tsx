import { type Metadata } from 'next';

import { readPageName } from '~/app/[locale]/(dashboard)/_components/readPageName';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { ScopedMessages } from '~/components/ScopedMessages';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';

import { HubBody } from './_components/hub/HubBody';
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
                    <PageHeader
                        lead={t('lead')}
                        title={await readPageName(routes.propCalculator.index)}
                    />
                    <HubBody />
                </div>
            </PageTransition>
        </ScopedMessages>
    );
}
