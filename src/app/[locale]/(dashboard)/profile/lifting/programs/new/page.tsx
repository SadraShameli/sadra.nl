import { type Metadata } from 'next';
import { Suspense } from 'react';

import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { ProgramEditor } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/ProgramEditor';
import { DashboardPage } from '~/components/dashboard';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { EMPTY_PROGRAM_DRAFT } from '~/lib/lifting/programs/ProgramDraft';
import { routes } from '~/lib/site/routes';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('lifting');
    return {
        description: t('programs.editor.lead'),
        title: t('programs.add'),
    };
}

export default async function NewProgramPage() {
    const { t } = await serverText('lifting');
    return (
        <PageTransition>
            <div className="app-lifting__program-new">
                <PageCrumb name={t('programs.add')} />
                <DashboardPage
                    backLink={{
                        href: routes.lifting.programs,
                        label: t('pages.programs.title'),
                    }}
                    description={t('programs.editor.lead')}
                    title={t('programs.add')}
                >
                    <Suspense
                        fallback={
                            <PendingPage>
                                <ProgramEditor draft={EMPTY_PROGRAM_DRAFT} />
                            </PendingPage>
                        }
                    >
                        <NewProgramContent />
                    </Suspense>
                </DashboardPage>
            </div>
        </PageTransition>
    );
}

async function NewProgramContent() {
    await requireSessionUser();
    return <ProgramEditor draft={EMPTY_PROGRAM_DRAFT} />;
}
