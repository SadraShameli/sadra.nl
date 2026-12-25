import { type Metadata } from 'next';
import { Suspense } from 'react';

import { loadProgram } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/loadProgram';
import { PendingProgram } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/PendingProgram';
import { ProgramDetail } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/ProgramDetail';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import {
    loadExerciseNames,
    loadOfficialExerciseNames,
} from '~/lib/lifting/loadExerciseNames';
import {
    loadOfficialProgram,
    loadOfficialPrograms,
} from '~/lib/lifting/OfficialCatalog';
import { programName } from '~/lib/lifting/programs/BuiltInProgramText';
import { HydrateClient, prefetch, trpc } from '~/trpc/server';

type ProgramPageProperties =
    PageProps<'/[locale]/profile/lifting/programs/[slug]'>;

export async function generateMetadata({
    params,
}: ProgramPageProperties): Promise<Metadata> {
    const { slug } = await params;
    const { t } = await serverText('lifting');
    const common = await serverText('common');
    const official = await loadOfficialProgram(slug);
    return {
        description: t('pages.program.metaDescription'),
        title:
            official === null
                ? await ownProgramName(slug)
                : programName(common.t, official.name),
    };
}

export async function generateStaticParams() {
    const programs = await loadOfficialPrograms();
    return programs.map(({ slug }) => ({ slug }));
}

export default function LiftingProgramDetailPage({
    params,
}: ProgramPageProperties) {
    return (
        <PageTransition>
            <div className="app-lifting__program">
                <Suspense
                    fallback={
                        <PendingPage>
                            <PendingProgram />
                        </PendingPage>
                    }
                >
                    <LiftingProgramDetailContent params={params} />
                </Suspense>
            </div>
        </PageTransition>
    );
}

async function LiftingProgramDetailContent({
    params,
}: Pick<ProgramPageProperties, 'params'>) {
    const { slug } = await params;
    const official = await loadOfficialProgram(slug);
    if (official === null) return <ProgramOfUser slug={slug} />;
    return (
        <Suspense
            fallback={
                <PendingPage>
                    <ProgramDetail
                        exerciseNames={await loadOfficialExerciseNames()}
                        program={official}
                    />
                </PendingPage>
            }
        >
            <ProgramOfUser slug={slug} />
        </Suspense>
    );
}

async function ownProgramName(slug: string): Promise<string> {
    await requireSessionUser();
    const { name } = await loadProgram(slug);
    return name;
}

async function ProgramOfUser({ slug }: { readonly slug: string }) {
    await requireSessionUser();
    const [program, exerciseNames] = await Promise.all([
        loadProgram(slug),
        loadExerciseNames(),
        prefetch(trpc.lifting.settings.get.queryOptions()),
        prefetch(trpc.lifting.program.listMine.queryOptions()),
    ]);
    return (
        <HydrateClient>
            <ProgramDetail exerciseNames={exerciseNames} program={program} />
        </HydrateClient>
    );
}
