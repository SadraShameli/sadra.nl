import { subDays } from 'date-fns';
import { ExternalLink } from 'lucide-react';
import { type Metadata } from 'next';
import { type ReactNode, Suspense } from 'react';

import { ExerciseProgress } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ExerciseProgress';
import {
    LiftingDetailHeader,
    PendingDetailHeader,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingDetailHeader';
import { PageTransition } from '~/components/PageTransition';
import { PendingPage } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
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

export async function generateMetadata({
    params,
}: ExercisePageProperties): Promise<Metadata> {
    const { slug } = await params;
    const { t } = await serverText('lifting');
    return {
        description: t('pages.exercise.metaDescription'),
        title: t('pages.exercise.metaTitle', { slug }),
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
    const exercise = await loadOrNotFound(() =>
        caller.lifting.exercise.get({ slug }),
    );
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
        <div className="flex flex-col gap-8">
            <LiftingDetailHeader
                backLink={{
                    href: routes.lifting.exercises,
                    label: t('pages.exercises.title'),
                }}
                description={exercise.instructions}
                meta={[
                    t(`labels.equipment.${exercise.equipment}`),
                    t(`labels.muscles.${exercise.primaryMuscle}`),
                ]}
                title={exercise.name}
            />
            {exercise.videoUrl && (
                <Button
                    asChild
                    className="w-fit gap-2"
                    type="button"
                    variant="outline"
                >
                    <a
                        href={exercise.videoUrl}
                        rel="noreferrer"
                        target="_blank"
                    >
                        <ExternalLink className="size-4" />
                        {t('exercises.watchDemo')}
                    </a>
                </Button>
            )}
            {children}
        </div>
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

async function PendingExerciseDetail() {
    const { t } = await serverText('lifting');
    return (
        <PendingPage>
            <div className="flex flex-col gap-8">
                <PendingDetailHeader
                    backLink={{
                        href: routes.lifting.exercises,
                        label: t('pages.exercises.title'),
                    }}
                    metaWidths={['w-10', 'w-8']}
                />
                <ExerciseProgress initialTrend={PENDING_TREND} />
            </div>
        </PendingPage>
    );
}
