import { Plus } from 'lucide-react';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import { ProgramsManager } from '~/app/[locale]/(dashboard)/profile/_components/lifting/ProgramsManager';
import { DashboardPage } from '~/components/dashboard';
import { PendingPage } from '~/components/PendingPage';
import { ScopedMessages } from '~/components/ScopedMessages';
import { Button } from '~/components/ui/button';
import { requireSessionUser } from '~/lib/auth/guards';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.programs');
    return { title: t('title') };
}

export default async function ProgramsPage() {
    const { t } = await serverText('profile.pages.programs');
    const programs = await serverText('profile.programs');
    return (
        <DashboardPage
            actions={
                <Button asChild>
                    <Link href={routes.lifting.programs}>
                        <Plus />
                        {programs.t('browse')}
                    </Link>
                </Button>
            }
            description={t('description')}
            title={t('title')}
        >
            <ScopedMessages namespaces={['lifting']}>
                <Suspense
                    fallback={
                        <PendingPage>
                            <ProgramsManager />
                        </PendingPage>
                    }
                >
                    <ProgramsContent />
                </Suspense>
            </ScopedMessages>
        </DashboardPage>
    );
}

async function ProgramsContent() {
    await requireSessionUser();
    return <ProgramsManager />;
}
