import { type Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { loadProgram } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/loadProgram';
import { ProgramEditor } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/ProgramEditor';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { SkeletonText } from '~/components/ui/skeleton';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { loadExerciseNames } from '~/lib/lifting/loadExerciseNames';
import {
    EMPTY_PROGRAM_DRAFT,
    programDraftOf,
} from '~/lib/lifting/programs/ProgramDraft';
import { routes } from '~/lib/site/routes';

type EditProgramPageProperties =
    PageProps<'/[locale]/profile/lifting/programs/[slug]/edit'>;

export default function EditProgramPage({ params }: EditProgramPageProperties) {
    return (
        <PageTransition>
            <div className="app-lifting__program-edit">
                <Suspense fallback={<PendingEditProgram />}>
                    <EditProgramContent params={params} />
                </Suspense>
            </div>
        </PageTransition>
    );
}

export async function generateMetadata({
    params,
}: EditProgramPageProperties): Promise<Metadata> {
    await requireSessionUser();
    const { slug } = await params;
    const { t } = await serverText('lifting');
    const { name } = await loadProgram(slug);
    return {
        description: t('programs.editor.lead'),
        title: t('programs.editNamed', { name }),
    };
}

async function EditProgramContent({
    params,
}: Pick<EditProgramPageProperties, 'params'>) {
    const { slug } = await params;
    await requireSessionUser();
    const { t } = await serverText('lifting');
    const common = await serverText('common.actions');
    const [program, exerciseNames] = await Promise.all([
        loadProgram(slug),
        loadExerciseNames(),
    ]);
    if (program.isOfficial) notFound();
    return (
        <>
            <PageCrumb
                name={common.t('edit')}
                parent={{
                    href: routes.lifting.program(slug),
                    name: program.name,
                }}
            />
            <PageHeader
                backLink={{
                    href: routes.lifting.program(slug),
                    label: program.name,
                }}
                lead={t('programs.editor.lead')}
                title={t('programs.editNamed', { name: program.name })}
            />
            <ProgramEditor
                draft={programDraftOf(program, exerciseNames)}
                key={program.updatedAt.toISOString()}
                program={{ id: program.id, slug }}
            />
        </>
    );
}

async function PendingEditProgram() {
    const { t } = await serverText('lifting');
    return (
        <PendingPage>
            <PageHeader
                backLink={{
                    href: routes.lifting.programs,
                    label: t('pages.programs.title'),
                }}
                lead={t('programs.editor.lead')}
                title={<SkeletonText className="w-56" />}
            />
            <ProgramEditor draft={EMPTY_PROGRAM_DRAFT} />
        </PendingPage>
    );
}
