import { Play } from 'lucide-react';
import { type Metadata } from 'next';
import { Suspense } from 'react';

import { WorkoutsManager } from '~/app/[locale]/(dashboard)/profile/_components/lifting/WorkoutsManager';
import { DashboardPage } from '~/components/dashboard';
import { PendingPage } from '~/components/PendingPage';
import { ScopedMessages } from '~/components/ScopedMessages';
import { Button } from '~/components/ui/button';
import { requireSessionUser } from '~/lib/auth/guards';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.workouts');
    return { title: t('title') };
}

export default async function WorkoutsPage() {
    const { t } = await serverText('profile.pages.workouts');
    const workouts = await serverText('profile.workouts');
    return (
        <DashboardPage
            actions={
                <Button asChild>
                    <Link href={routes.lifting.log}>
                        <Play />
                        {workouts.t('start')}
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
                            <WorkoutsManager />
                        </PendingPage>
                    }
                >
                    <WorkoutsContent />
                </Suspense>
            </ScopedMessages>
        </DashboardPage>
    );
}

async function WorkoutsContent() {
    await requireSessionUser();
    return <WorkoutsManager />;
}
