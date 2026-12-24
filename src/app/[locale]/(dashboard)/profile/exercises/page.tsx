import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    ExercisesManager,
    NewExerciseButton,
} from '~/app/[locale]/(dashboard)/profile/_components/lifting/ExercisesManager';
import { DashboardPage } from '~/components/dashboard';
import { PendingPage } from '~/components/PendingPage';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';

export default async function ExercisesPage() {
    const { t } = await serverText('profile.pages.exercises');
    return (
        <DashboardPage
            actions={
                <ScopedMessages namespaces={['lifting']}>
                    <NewExerciseButton />
                </ScopedMessages>
            }
            description={t('description')}
            title={t('title')}
        >
            <ScopedMessages namespaces={['lifting']}>
                <Suspense
                    fallback={
                        <PendingPage>
                            <ExercisesManager />
                        </PendingPage>
                    }
                >
                    <ExercisesContent />
                </Suspense>
            </ScopedMessages>
        </DashboardPage>
    );
}

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.pages.exercises');
    return { title: t('title') };
}

async function ExercisesContent() {
    await requireSessionUser();
    return <ExercisesManager />;
}
