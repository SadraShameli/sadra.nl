import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import 'server-only';

import type { PrKind } from '~/lib/lifting/types';
import type { db as DatabaseType } from '~/server/db';

import { PrDetectionPipeline, type PrSet } from '~/lib/lifting/pr-detection';
import {
    liftingPersonalRecord,
    liftingSet,
    liftingWorkout,
    liftingWorkoutExercise,
} from '~/server/db';

const RECORD_LOCK_PREFIX = 'lifting-records:';

export class PrSyncService {
    private readonly pipeline = new PrDetectionPipeline();

    constructor(private readonly database: typeof DatabaseType) {}

    async resolveExerciseId(
        userId: string,
        workoutExerciseId: string,
    ): Promise<null | string> {
        const row = await this.database.query.liftingWorkoutExercise.findFirst({
            where: (w, { eq: equals }) => equals(w.id, workoutExerciseId),
            with: { workout: true },
        });
        return row?.workout.userId === userId ? row.exerciseId : null;
    }

    async syncExercise(userId: string, exerciseId: string): Promise<void> {
        const lockName = `${RECORD_LOCK_PREFIX}${userId}:${exerciseId}`;
        await this.database.transaction(async (transaction) => {
            await transaction.execute(
                sql`select pg_advisory_xact_lock(hashtextextended(${lockName}, 0))`,
            );
            const setsQuery = await transaction
                .select({
                    completedAt: liftingSet.completedAt,
                    id: liftingSet.id,
                    reps: liftingSet.reps,
                    type: liftingSet.type,
                    weightKg: liftingSet.weightKg,
                })
                .from(liftingSet)
                .innerJoin(
                    liftingWorkoutExercise,
                    eq(liftingWorkoutExercise.id, liftingSet.workoutExerciseId),
                )
                .innerJoin(
                    liftingWorkout,
                    eq(liftingWorkout.id, liftingWorkoutExercise.workoutId),
                )
                .where(
                    and(
                        eq(liftingWorkout.userId, userId),
                        eq(liftingWorkoutExercise.exerciseId, exerciseId),
                    ),
                )
                .orderBy(
                    asc(liftingSet.completedAt),
                    asc(liftingWorkout.startedAt),
                );

            const ordered: PrSet[] = setsQuery
                .filter(
                    (
                        r,
                    ): r is typeof r & {
                        completedAt: Date;
                        reps: number;
                        weightKg: number;
                    } =>
                        r.completedAt !== null &&
                        r.weightKg !== null &&
                        r.reps !== null &&
                        isWorkingType(r.type),
                )
                .map((r) => ({
                    completedAt: r.completedAt,
                    id: r.id,
                    reps: r.reps,
                    weightKg: r.weightKg,
                }));

            const history: PrSet[] = [];
            const prRows: Array<{
                achievedAt: Date;
                exerciseId: string;
                kind: PrKind;
                reps: number;
                setId: string;
                userId: string;
                valueNumeric: number;
                weightKg: number;
            }> = [];
            const prSetIds = new Set<string>();

            for (const set of ordered) {
                const unlocked = this.pipeline.run(history, set);
                for (const u of unlocked) {
                    prRows.push({
                        achievedAt: u.achievedAt,
                        exerciseId,
                        kind: u.kind,
                        reps: u.reps,
                        setId: u.setId,
                        userId,
                        valueNumeric: u.valueNumeric,
                        weightKg: u.weightKg,
                    });
                    prSetIds.add(u.setId);
                }
                history.push(set);
            }

            await transaction
                .delete(liftingPersonalRecord)
                .where(
                    and(
                        eq(liftingPersonalRecord.userId, userId),
                        eq(liftingPersonalRecord.exerciseId, exerciseId),
                    ),
                );

            if (prRows.length > 0) {
                const q = transaction
                    .insert(liftingPersonalRecord)
                    .values(prRows);
                await q;
            }

            const allIds = setsQuery.map((s) => s.id);
            if (allIds.length > 0) {
                await transaction
                    .update(liftingSet)
                    .set({ isPr: false })
                    .where(inArray(liftingSet.id, allIds));
            }
            if (prSetIds.size > 0) {
                await transaction
                    .update(liftingSet)
                    .set({ isPr: true })
                    .where(inArray(liftingSet.id, [...prSetIds]));
            }
        });
    }
}

function isWorkingType(type: string): boolean {
    return ['amrap', 'backoff', 'failure', 'topset', 'working'].includes(type);
}
