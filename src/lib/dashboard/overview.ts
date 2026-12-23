import type { UnitWeight } from '~/lib/lifting/types';
import type {
    ExecutionDeviation,
    Grade,
    Outcome,
    PrepCheckKey,
} from '~/lib/trading/types';

export enum ActivityKind {
    Assessment = 'assessment',
    Payout = 'payout',
    Record = 'record',
    Workout = 'workout',
}

export enum AttentionKind {
    MissingOutcome = 'missing-outcome',
    PlanRulesChanged = 'plan-rules-changed',
    UnfinishedWorkout = 'unfinished-workout',
}

export type ActivityEntry =
    AssessmentActivity | PayoutActivity | RecordActivity | WorkoutActivity;

export type AttentionEntry =
    | MissingOutcomeAttention
    | PlanRulesChangedAttention
    | UnfinishedWorkoutAttention;

export interface OverviewAssessment {
    readonly createdAt: Date;
    readonly executionDeviations: readonly ExecutionDeviation[];
    readonly followedPlan: boolean | null;
    readonly grade: Grade;
    readonly id: string;
    readonly outcome: null | Outcome;
}

export interface OverviewPrep {
    readonly date: string;
    readonly openChecks: readonly PrepCheckKey[];
    readonly planName: string;
    readonly totalChecks: number;
}

export interface OverviewRecord {
    readonly achievedAt: Date;
    readonly exerciseName: string;
    readonly exerciseSlug: string;
    readonly id: string;
    readonly reps: null | number;
    readonly weightKg: null | number;
}

export interface OverviewTotals {
    readonly devices: null | number;
    readonly propAccounts: number;
    readonly sessions: number;
    readonly tradingPlans: number;
    readonly workouts: number;
}

export interface OverviewWorkout {
    readonly endedAt: Date | null;
    readonly id: string;
    readonly name: string;
    readonly setCount: number;
    readonly startedAt: Date;
}

export interface ProfileOverview {
    readonly activity: readonly ActivityEntry[];
    readonly assessments: readonly OverviewAssessment[];
    readonly attention: readonly AttentionEntry[];
    readonly prep: null | OverviewPrep;
    readonly records: readonly OverviewRecord[];
    readonly totals: OverviewTotals;
    readonly unitWeight: UnitWeight;
    readonly workouts: readonly OverviewWorkout[];
}

interface AssessmentActivity {
    readonly assessment: OverviewAssessment;
    readonly at: Date;
    readonly kind: ActivityKind.Assessment;
}

interface MissingOutcomeAttention {
    readonly at: Date;
    readonly count: number;
    readonly grade: Grade;
    readonly kind: AttentionKind.MissingOutcome;
}

interface PayoutActivity {
    readonly accountId: string;
    readonly accountLabel: string;
    readonly at: Date;
    readonly id: string;
    readonly kind: ActivityKind.Payout;
    readonly paidOn: string;
}

interface PlanRulesChangedAttention {
    readonly accountId: string;
    readonly accountLabel: string;
    readonly count: number;
    readonly kind: AttentionKind.PlanRulesChanged;
}

interface RecordActivity {
    readonly at: Date;
    readonly kind: ActivityKind.Record;
    readonly record: OverviewRecord;
}

interface UnfinishedWorkoutAttention {
    readonly at: Date;
    readonly kind: AttentionKind.UnfinishedWorkout;
    readonly name: string;
    readonly workoutId: string;
}

interface WorkoutActivity {
    readonly at: Date;
    readonly kind: ActivityKind.Workout;
    readonly workout: OverviewWorkout;
}
