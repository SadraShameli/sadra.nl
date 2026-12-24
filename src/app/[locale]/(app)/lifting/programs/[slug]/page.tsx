import { type Metadata } from 'next';
import { type ReactNode, Suspense } from 'react';

import { LiftingDetailHeader } from '~/app/[locale]/(app)/lifting/_components/LiftingDetailHeader';
import { LiftingDetailSkeleton } from '~/app/[locale]/(app)/lifting/_components/LiftingSkeletons';
import { LiftingUserSection } from '~/app/[locale]/(app)/lifting/_components/LiftingUserSection';
import { ProgramEnrollCard } from '~/app/[locale]/(app)/lifting/_components/ProgramEnrollCard';
import { ProgramScheduleTabs } from '~/app/[locale]/(app)/lifting/_components/ProgramScheduleTabs';
import { TitledCardSkeleton } from '~/components/PageSkeleton';
import { PageTransition } from '~/components/PageTransition';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import {
    loadOfficialProgram,
    loadOfficialPrograms,
    type ProgramRow,
} from '~/lib/lifting/OfficialCatalog';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { loadOrNotFound } from '~/trpc/loadOrNotFound';
import { caller } from '~/trpc/server';

type ProgramPageProperties = PageProps<'/[locale]/lifting/programs/[slug]'>;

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
            <main
                className={cn(
                    'app-lifting__program',
                    'container pt-spacing pb-24',
                )}
            >
                <Suspense fallback={<LiftingDetailSkeleton />}>
                    <LiftingProgramDetailContent params={params} />
                </Suspense>
            </main>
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
    const { t } = await serverText('lifting');
    const official = await loadOfficialProgram(slug);
    return official ? (
        <ProgramOverview program={official}>
            <Suspense
                fallback={<TitledCardSkeleton title={t('programs.enroll')} />}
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

async function ProgramOverview({
    children,
    program,
}: {
    readonly children: ReactNode;
    readonly program: ProgramRow;
}) {
    const { t } = await serverText('lifting');
    return (
        <div className="flex flex-col gap-8">
            <LiftingDetailHeader
                backLink={{
                    href: routes.lifting.programs,
                    label: t('pages.programs.title'),
                }}
                description={program.description}
                meta={[
                    t(`labels.programCategories.${program.category}`),
                    t('programs.daysPerWeek', { days: program.daysPerWeek }),
                    t('programs.weeks', { count: program.lengthWeeks }),
                ]}
                title={program.name}
            />
            {children}
            <ProgramScheduleTabs schedule={program.schedule} />
        </div>
    );
}
