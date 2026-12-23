import {
    type ActivityEntry,
    ActivityKind,
    type OverviewAssessment,
    type OverviewRecord,
    type OverviewWorkout,
} from './overview';

export const ACTIVITY_LIMIT = 4;

export interface PaidPayout {
    readonly accountId: string;
    readonly accountLabel: string;
    readonly id: string;
    readonly paidOn: string;
}

interface ActivitySource {
    readonly assessments: readonly OverviewAssessment[];
    readonly payouts: readonly PaidPayout[];
    readonly records: readonly OverviewRecord[];
    readonly workouts: readonly OverviewWorkout[];
}

export function mergeActivity({
    assessments,
    payouts,
    records,
    workouts,
}: ActivitySource): ActivityEntry[] {
    const entries: ActivityEntry[] = [
        ...assessments
            .filter(({ outcome }) => outcome !== null)
            .map((assessment) => ({
                assessment,
                at: assessment.createdAt,
                kind: ActivityKind.Assessment as const,
            })),
        ...payouts.map((payout) => ({
            ...payout,
            at: new Date(payout.paidOn),
            kind: ActivityKind.Payout as const,
        })),
        ...records.map((record) => ({
            at: record.achievedAt,
            kind: ActivityKind.Record as const,
            record,
        })),
        ...workouts.flatMap((workout) =>
            workout.endedAt === null
                ? []
                : {
                      at: workout.endedAt,
                      kind: ActivityKind.Workout as const,
                      workout,
                  },
        ),
    ];
    return entries
        .toSorted((a, b) => b.at.getTime() - a.at.getTime())
        .slice(0, ACTIVITY_LIMIT);
}
