import type { UnitWeight } from '~/lib/lifting/types';
import type { UsdCents } from '~/lib/prop-accounts/core';
import type {
    ExecutionDeviation,
    Grade,
    Outcome,
    PrepCheckKey,
} from '~/lib/trading/types';

export const SHOWN_TRADES = 6;
export const SHOWN_WORKOUTS = 2;

export enum AttentionKind {
    MissingOutcome = 'missing-outcome',
    PlanRulesChanged = 'plan-rules-changed',
    UnfinishedWorkout = 'unfinished-workout',
}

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
    readonly outcomeR: null | number;
}

export interface OverviewPayout {
    readonly accountLabel: string;
    readonly cents: UsdCents;
    readonly paidOn: string;
}

export interface OverviewPrep {
    readonly date: string;
    readonly openChecks: readonly PrepCheckKey[];
    readonly totalChecks: number;
}

export interface OverviewProgram {
    readonly day: number;
    readonly name: string;
    readonly week: number;
}

export interface OverviewRecord {
    readonly achievedAt: Date;
    readonly exerciseName: string;
    readonly exerciseSlug: string;
    readonly id: string;
    readonly reps: null | number;
    readonly weightKg: null | number;
}

export interface OverviewWorkout {
    readonly endedAt: Date | null;
    readonly id: string;
    readonly name: string;
    readonly setCount: number;
    readonly startedAt: Date;
}

export interface ProfileOverview {
    readonly assessments: readonly OverviewAssessment[];
    readonly attention: readonly AttentionEntry[];
    readonly isPlanToReview: boolean;
    readonly payouts: readonly OverviewPayout[];
    readonly prep: null | OverviewPrep;
    readonly program: null | OverviewProgram;
    readonly propAccounts: OverviewPropAccounts;
    readonly record: null | OverviewRecord;
    readonly unitWeight: UnitWeight;
    readonly workouts: readonly OverviewWorkout[];
}

interface MissingOutcomeAttention {
    readonly at: Date;
    readonly count: number;
    readonly grade: Grade;
    readonly kind: AttentionKind.MissingOutcome;
}

interface OverviewPropAccounts {
    readonly active: number;
    readonly stages: string;
}

interface PlanRulesChangedAttention {
    readonly accountId: string;
    readonly accountLabel: string;
    readonly count: number;
    readonly kind: AttentionKind.PlanRulesChanged;
}

interface UnfinishedWorkoutAttention {
    readonly at: Date;
    readonly kind: AttentionKind.UnfinishedWorkout;
    readonly name: string;
    readonly workoutId: string;
}
