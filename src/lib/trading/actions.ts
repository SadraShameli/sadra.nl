'use server';

import { and, eq, sql } from 'drizzle-orm';
import { refresh } from 'next/cache';

import { getServerSession } from '~/lib/auth/server';
import { redirect } from '~/lib/i18n/navigation';
import { requestLocale } from '~/lib/i18n/requestLocale';
import { textIn } from '~/lib/i18n/textIn';
import {
    type AssessmentIdActionInput,
    assessmentIdActionSchema,
    type CreateTradingPlanInput,
    type DeletePrepInput,
    type PlanIdActionInput,
    planIdActionSchema,
    prepDeletionSchema,
    type RecordAssessmentOutcomeInput,
    recordAssessmentOutcomeInputSchema,
    type ReorderTradingPlansInput,
    reorderTradingPlansInputSchema,
    type SaveAssessmentInput,
    saveAssessmentInputSchema,
    type SavePrepInput,
    savePrepInputSchema,
    tradingPlanCreationSchema,
    type UpdateTradingPlanInput,
    updateTradingPlanInputSchema,
} from '~/lib/schemas/trading';
import { routes, withQuery } from '~/lib/site/routes';
import { dateKey } from '~/lib/trading/analytics';
import { DEFAULT_PLAN, DEFAULT_PLAN_NAME } from '~/lib/trading/defaults';
import {
    shownPlanName,
    storedPlanConfig,
    storedPlanName,
} from '~/lib/trading/planText';
import { PREP_CHECK_KEYS } from '~/lib/trading/types';
import { storedAssessmentResult } from '~/lib/trading/writeStoredAssessment';
import {
    dailyPreparations,
    db,
    tradeAssessments,
    tradingPlans,
} from '~/server/db';

const DEFAULT_PLAN_LOCK_PREFIX = 'trading-default-plan:';

export async function cloneTradingPlan(
    input: PlanIdActionInput,
): Promise<void> {
    const { planId } = planIdActionSchema.parse(input);
    const userId = await requireUserId();

    const [source] = await db
        .select()
        .from(tradingPlans)
        .where(
            and(eq(tradingPlans.id, planId), eq(tradingPlans.userId, userId)),
        )
        .limit(1);

    if (!source) {
        redirect({
            href: withQuery(routes.profile.tradingPlans, {
                error: 'plan_not_found',
            }),
            locale: await requestLocale(),
        });
    }

    const text = textIn(await requestLocale(), 'tradeChecklist');
    const [copy] = await db
        .insert(tradingPlans)
        .values({
            config: source.config,
            isActive: false,
            name: text.t('plan.copyName', {
                name: shownPlanName(text, source.name),
            }),
            userId,
        })
        .returning({ id: tradingPlans.id });

    if (!copy) throw new Error('Failed to clone trading plan');
    redirect({
        href: withQuery(routes.profile.tradingPlans, {
            plan: copy.id,
            success: 'plan_cloned',
        }),
        locale: await requestLocale(),
    });
}

export async function createDefaultTradingPlan(): Promise<void> {
    const userId = await requireUserId();
    await db.transaction(async (tx) => {
        await tx.execute(
            sql`select pg_advisory_xact_lock(hashtextextended(${`${DEFAULT_PLAN_LOCK_PREFIX}${userId}`}, 0))`,
        );
        const [existing] = await tx
            .select({ id: tradingPlans.id })
            .from(tradingPlans)
            .where(eq(tradingPlans.userId, userId))
            .limit(1);
        if (existing) return;
        await tx.insert(tradingPlans).values({
            config: DEFAULT_PLAN,
            isActive: true,
            name: DEFAULT_PLAN_NAME,
            userId,
        });
    });
    refresh();
}

export async function createTradingPlan(
    input: CreateTradingPlanInput,
): Promise<void> {
    const data = tradingPlanCreationSchema.parse(input);
    const userId = await requireUserId();

    const existing = await db
        .select({ id: tradingPlans.id })
        .from(tradingPlans)
        .where(eq(tradingPlans.userId, userId))
        .limit(1);
    const shouldBeActive = existing.length === 0;
    const text = textIn(await requestLocale(), 'tradeChecklist');

    const [created] = await db
        .insert(tradingPlans)
        .values({
            config: DEFAULT_PLAN,
            isActive: shouldBeActive,
            name: storedPlanName(text, data.name),
            userId,
        })
        .returning({ id: tradingPlans.id });

    if (!created) throw new Error('Failed to create trading plan');
    redirect({
        href: withQuery(routes.profile.tradingPlans, {
            plan: created.id,
            success: 'plan_created',
        }),
        locale: await requestLocale(),
    });
}

export async function deleteAllAssessments(): Promise<void> {
    const userId = await requireUserId();
    await db
        .delete(tradeAssessments)
        .where(eq(tradeAssessments.userId, userId));
    refresh();
}

export async function deleteAssessment(
    input: AssessmentIdActionInput,
): Promise<void> {
    const { id } = assessmentIdActionSchema.parse(input);
    const userId = await requireUserId();
    await db
        .delete(tradeAssessments)
        .where(
            and(
                eq(tradeAssessments.id, id),
                eq(tradeAssessments.userId, userId),
            ),
        );
    refresh();
}

export async function deletePrep(input: DeletePrepInput): Promise<void> {
    const data = prepDeletionSchema.parse(input);
    const userId = await requireUserId();
    await db
        .delete(dailyPreparations)
        .where(
            and(
                eq(dailyPreparations.userId, userId),
                eq(dailyPreparations.date, data.date),
            ),
        );
    refresh();
}

export async function deleteTradingPlan(
    input: PlanIdActionInput,
): Promise<void> {
    const { planId } = planIdActionSchema.parse(input);
    const userId = await requireUserId();

    const all = await db
        .select({ id: tradingPlans.id, isActive: tradingPlans.isActive })
        .from(tradingPlans)
        .where(eq(tradingPlans.userId, userId));

    if (all.length <= 1) {
        redirect({
            href: withQuery(routes.profile.tradingPlans, {
                error: 'plan_last_remaining',
            }),
            locale: await requestLocale(),
        });
    }

    const target = all.find((p) => p.id === planId);
    if (!target) {
        redirect({
            href: withQuery(routes.profile.tradingPlans, {
                error: 'plan_not_found',
            }),
            locale: await requestLocale(),
        });
    }

    await db
        .delete(tradingPlans)
        .where(
            and(eq(tradingPlans.id, planId), eq(tradingPlans.userId, userId)),
        );

    if (target.isActive) {
        const next = all.find((p) => p.id !== planId);
        if (next) {
            await db
                .update(tradingPlans)
                .set({ isActive: true })
                .where(
                    and(
                        eq(tradingPlans.id, next.id),
                        eq(tradingPlans.userId, userId),
                    ),
                );
        }
    }

    redirect({
        href: withQuery(routes.profile.tradingPlans, {
            success: 'plan_deleted',
        }),
        locale: await requestLocale(),
    });
}

export async function recordAssessmentOutcome(
    input: RecordAssessmentOutcomeInput,
): Promise<void> {
    const data = recordAssessmentOutcomeInputSchema.parse(input);
    const userId = await requireUserId();
    const updated = await db
        .update(tradeAssessments)
        .set({
            actualRiskTaken: data.actualRiskTaken,
            executionDeviations: data.executionDeviations,
            followedPlan: data.followedPlan,
            outcome: data.outcome,
            outcomeNotes: data.notes,
            outcomeR: data.outcomeR,
            outcomeRecordedAt: new Date(),
        })
        .where(
            and(
                eq(tradeAssessments.id, data.id),
                eq(tradeAssessments.userId, userId),
            ),
        )
        .returning({ id: tradeAssessments.id });
    if (updated.length === 0) {
        throw new Error('Assessment not found or access denied');
    }
    refresh();
}

export async function reorderTradingPlans(
    input: ReorderTradingPlansInput,
): Promise<void> {
    const data = reorderTradingPlansInputSchema.parse(input);
    const userId = await requireUserId();
    await db.transaction(async (tx) => {
        for (const [index, id] of data.orderedIds.entries()) {
            await tx
                .update(tradingPlans)
                .set({ sortOrder: index })
                .where(
                    and(
                        eq(tradingPlans.id, id),
                        eq(tradingPlans.userId, userId),
                    ),
                );
        }
    });
    refresh();
}

export async function saveAssessment(
    input: SaveAssessmentInput,
): Promise<{ id: string }> {
    const data = saveAssessmentInputSchema.parse(input);
    const userId = await requireUserId();
    const text = textIn(await requestLocale(), 'tradeChecklist');
    const [row] = await db
        .insert(tradeAssessments)
        .values({
            answers: data.answers,
            grade: data.result.grade,
            planId: data.planId,
            planSnapshot: storedPlanConfig(text, data.planSnapshot),
            recommendation: data.result.recommendation,
            result: storedAssessmentResult(data.result),
            score: data.result.score,
            userId,
        })
        .returning({ id: tradeAssessments.id });
    if (!row) throw new Error('Failed to record assessment');
    refresh();
    return { id: row.id };
}

export async function savePrep(input: SavePrepInput): Promise<void> {
    const data = savePrepInputSchema.parse(input);
    if (data.date !== dateKey(new Date()))
        throw new Error('Only the preparation of today can be saved');
    const userId = await requireUserId();
    const completed = PREP_CHECK_KEYS.filter((k) => data.checks[k]).length;
    const score = (completed / PREP_CHECK_KEYS.length) * 100;
    await db
        .insert(dailyPreparations)
        .values({
            checks: data.checks,
            date: data.date,
            notes: data.notes,
            planId: data.planId,
            score,
            userId,
        })
        .onConflictDoUpdate({
            set: {
                checks: data.checks,
                notes: data.notes,
                planId: data.planId,
                score,
                updatedAt: new Date(),
            },
            target: [dailyPreparations.userId, dailyPreparations.date],
        });
    refresh();
}

export async function setActiveTradingPlan(
    input: PlanIdActionInput,
): Promise<void> {
    const { planId } = planIdActionSchema.parse(input);
    const userId = await requireUserId();
    await db.transaction(async (tx) => {
        await tx
            .update(tradingPlans)
            .set({ isActive: false })
            .where(eq(tradingPlans.userId, userId));
        await tx
            .update(tradingPlans)
            .set({ isActive: true })
            .where(
                and(
                    eq(tradingPlans.id, planId),
                    eq(tradingPlans.userId, userId),
                ),
            );
    });
    refresh();
}

export async function updateTradingPlan(
    input: UpdateTradingPlanInput,
): Promise<void> {
    const data = updateTradingPlanInputSchema.parse(input);
    const userId = await requireUserId();
    const text = textIn(await requestLocale(), 'tradeChecklist');
    const updated = await db
        .update(tradingPlans)
        .set({
            config: storedPlanConfig(text, data.config),
            name: storedPlanName(text, data.name),
            updatedAt: new Date(),
        })
        .where(
            and(
                eq(tradingPlans.id, data.planId),
                eq(tradingPlans.userId, userId),
            ),
        )
        .returning({ id: tradingPlans.id });
    if (updated.length === 0) {
        redirect({
            href: withQuery(routes.profile.tradingPlans, {
                error: 'plan_not_found',
            }),
            locale: await requestLocale(),
        });
    }
    redirect({
        href: withQuery(routes.profile.tradingPlans, {
            plan: data.planId,
            success: 'plan_saved',
        }),
        locale: await requestLocale(),
    });
}

async function requireUserId(): Promise<string> {
    const session = await getServerSession();
    if (!session?.user.id) {
        redirect({
            href: routes.auth.login,
            locale: await requestLocale(),
        });
    }
    return session.user.id;
}
