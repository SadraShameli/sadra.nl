import { subDays } from 'date-fns';
import { ExternalLink } from 'lucide-react';
import { type Metadata } from 'next';
import { cache, type ReactNode, Suspense } from 'react';

import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { ExerciseProgress } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ExerciseProgress';
import { UnbrokenFacts } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/UnbrokenFacts';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
import { requireSessionUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import {
    type ExerciseRow,
    loadOfficialExercise,
    loadOfficialExercises,
} from '~/lib/lifting/OfficialCatalog';
import { routes } from '~/lib/site/routes';
import { loadOrNotFound } from '~/trpc/loadOrNotFound';
import { caller, HydrateClient, prefetch, trpc } from '~/trpc/server';

type ExercisePageProperties =
    PageProps<'/[locale]/profile/lifting/exercises/[slug]'>;

const PENDING_TREND = {
    exerciseId: '',
    from: new Date(0),
    to: new Date(0),
};

const loadOwnExercise = cache(async (slug: string) =>
    loadOrNotFound(() => caller.lifting.exercise.get({ slug })),
);

export async function generateMetadata({
    params,
}: ExercisePageProperties): Promise<Metadata> {
    const { slug } = await params;
    const { t } = await serverText('lifting');
    const official = await loadOfficialExercise(slug);
    return {
        description: t('pages.exercise.metaDescription'),
        title: official?.name ?? (await ownExerciseName(slug)),
    };
}

export async function generateStaticParams() {
    const { rows } = await loadOfficialExercises();
    return rows.map(({ slug }) => ({ slug }));
}

export default function LiftingExerciseDetailPage({
    params,
}: ExercisePageProperties) {
    return (
        <PageTransition>
            <div className="app-lifting__exercise-detail">
                <Suspense fallback={<PendingExerciseDetail />}>
                    <LiftingExerciseDetailContent params={params} />
                </Suspense>
            </div>
        </PageTransition>
    );
}

async function CustomExerciseDetail({ slug }: { readonly slug: string }) {
    await requireSessionUser();
    const exercise = await loadOwnExercise(slug);
    return (
        <ExerciseOverview exercise={exercise}>
            <ExerciseData exerciseId={exercise.id} />
        </ExerciseOverview>
    );
}

async function ExerciseData({ exerciseId }: { readonly exerciseId: string }) {
    await requireSessionUser();
    const to = new Date();
    const trend = { exerciseId, from: subDays(to, 90), to };
    await Promise.all([
        prefetch(trpc.lifting.settings.get.queryOptions()),
        prefetch(trpc.lifting.analytics.e1rmTrend.queryOptions(trend)),
        prefetch(
            trpc.lifting.analytics.prTimeline.queryOptions({ id: exerciseId }),
        ),
    ]);
    return (
        <HydrateClient>
            <ExerciseProgress initialTrend={trend} />
        </HydrateClient>
    );
}

async function ExerciseOverview({
    children,
    exercise,
}: {
    readonly children: ReactNode;
    readonly exercise: ExerciseRow;
}) {
    const { t } = await serverText('lifting');
    return (
        <>
            <PageCrumb name={exercise.name} />
            <PageHeader
                actions={
                    exercise.videoUrl === null ? undefined : (
                        <Button asChild variant="outline">
                            <a
                                href={exercise.videoUrl}
                                rel="noreferrer"
                                target="_blank"
                            >
                                <ExternalLink />
                                {t('exercises.watchDemo')}
                            </a>
                        </Button>
                    )
                }
                backLink={{
                    href: routes.lifting.exercises,
                    label: t('pages.exercises.title'),
                }}
                lead={exercise.instructions}
                meta={
                    <p className="m-0 text-sm text-ink-muted">
                        <UnbrokenFacts
                            facts={[
                                t(`labels.muscles.${exercise.primaryMuscle}`),
                                t(`labels.equipment.${exercise.equipment}`),
                            ]}
                        />
                    </p>
                }
                title={exercise.name}
            />
            {children}
        </>
    );
}

async function LiftingExerciseDetailContent({
    params,
}: Pick<ExercisePageProperties, 'params'>) {
    const { slug } = await params;
    const official = await loadOfficialExercise(slug);
    return official ? (
        <ExerciseOverview exercise={official}>
            <Suspense
                fallback={
                    <PendingPage>
                        <ExerciseProgress initialTrend={PENDING_TREND} />
                    </PendingPage>
                }
            >
                <ExerciseData exerciseId={official.id} />
            </Suspense>
        </ExerciseOverview>
    ) : (
        <CustomExerciseDetail slug={slug} />
    );
}

async function ownExerciseName(slug: string): Promise<string> {
    await requireSessionUser();
    const { name } = await loadOwnExercise(slug);
    return name;
}

async function PendingExerciseDetail() {
    const { t } = await serverText('lifting');
    return (
        <PendingPage>
            <PageHeader
                backLink={{
                    href: routes.lifting.exercises,
                    label: t('pages.exercises.title'),
                }}
                meta={
                    <p className="m-0 text-sm">
                        <SkeletonText className="w-32" />
                    </p>
                }
                title={<SkeletonText className="w-56" />}
            />
            <ExerciseProgress initialTrend={PENDING_TREND} />
        </PendingPage>
    );
}
