import { type Metadata } from 'next';
import { type ReactNode, Suspense } from 'react';

import {
    LiftingDetailHeader,
    PendingDetailHeader,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingDetailHeader';
import { LiftingUserSection } from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingUserSection';
import { ProgramEnrollCard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramEnrollCard';
import {
    PendingScheduleTabs,
    ProgramScheduleTabs,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramScheduleTabs';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { SkeletonText } from '~/components/ui/skeleton';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import {
    loadOfficialProgram,
    loadOfficialPrograms,
    type ProgramRow,
} from '~/lib/lifting/OfficialCatalog';
import {
    programDescription,
    programName,
} from '~/lib/lifting/programs/BuiltInProgramText';
import { routes } from '~/lib/site/routes';
import { loadOrNotFound } from '~/trpc/loadOrNotFound';
import { caller } from '~/trpc/server';

type ProgramPageProperties =
    PageProps<'/[locale]/profile/lifting/programs/[slug]'>;

export async function generateMetadata({
    params,
}: ProgramPageProperties): Promise<Metadata> {
    const { slug } = await params;
    const { t } = await serverText('lifting');
    return {
        description: t('pages.program.metaDescription'),
        title: t('pages.program.metaTitle', { slug }),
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
                <Suspense fallback={<PendingProgramDetail />}>
                    <LiftingProgramDetailContent params={params} />
                </Suspense>
            </div>
        </PageTransition>
    );
}

async function CustomProgramDetail({ slug }: { readonly slug: string }) {
    await requireSessionUser();
    const program = await loadOrNotFound(() =>
        caller.lifting.program.get({ slug }),
    );
    return (
        <LiftingUserSection>
            <ProgramOverview program={program}>
                <ProgramEnrollCard program={program} />
            </ProgramOverview>
        </LiftingUserSection>
    );
}

async function LiftingProgramDetailContent({
    params,
}: Pick<ProgramPageProperties, 'params'>) {
    const { slug } = await params;
    const official = await loadOfficialProgram(slug);
    return official ? (
        <ProgramOverview program={official}>
            <Suspense
                fallback={
                    <PendingPage>
                        <ProgramEnrollCard program={official} />
                    </PendingPage>
                }
            >
                <LiftingUserSection>
                    <ProgramEnrollCard program={official} />
                </LiftingUserSection>
            </Suspense>
        </ProgramOverview>
    ) : (
        <CustomProgramDetail slug={slug} />
    );
}

async function PendingProgramDetail() {
    const { t } = await serverText('lifting');
    return (
        <PendingPage>
            <div className="flex flex-col gap-8">
                <PendingDetailHeader
                    backLink={{
                        href: routes.lifting.programs,
                        label: t('pages.programs.title'),
                    }}
                    description={
                        <>
                            <SkeletonText className="w-full md:w-120" />
                            <SkeletonText className="w-full md:hidden" />
                            <SkeletonText className="w-40 md:hidden" />
                        </>
                    }
                    metaWidths={['w-12', 'w-14', 'w-13']}
                />
                <ProgramEnrollCard program={undefined} />
                <PendingScheduleTabs />
            </div>
        </PendingPage>
    );
}

async function ProgramOverview({
    children,
    program,
}: {
    readonly children: ReactNode;
    readonly program: ProgramRow;
}) {
    const { t } = await serverText('lifting');
    const common = await serverText('common');
    return (
        <div className="flex flex-col gap-8">
            <LiftingDetailHeader
                backLink={{
                    href: routes.lifting.programs,
                    label: t('pages.programs.title'),
                }}
                description={programDescription(t, program)}
                meta={[
                    t(`labels.programCategories.${program.category}`),
                    t('programs.daysPerWeek', { days: program.daysPerWeek }),
                    t('programs.weeks', { count: program.lengthWeeks }),
                ]}
                title={programName(common.t, program.name)}
            />
            {children}
            <ProgramScheduleTabs schedule={program.schedule} />
        </div>
    );
}
