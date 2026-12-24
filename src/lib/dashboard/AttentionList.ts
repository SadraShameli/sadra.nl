import type { Grade } from '~/lib/trading/types';

import { type TextContext } from '~/lib/i18n/Translator';
import { workoutName } from '~/lib/lifting/workout-name';

import { type AttentionEntry, AttentionKind } from './overview';

interface AttentionSource {
    readonly missingOutcome: MissingOutcome | undefined;
    readonly openWorkout: OpenWorkout | undefined;
    readonly propAccounts: readonly CheckedPropAccount[];
}

interface CheckedPropAccount {
    readonly id: string;
    readonly label: string;
    readonly planRulesChanged: boolean | null;
}

interface MissingOutcome {
    readonly at: Date;
    readonly count: number;
    readonly grade: Grade;
}

interface OpenWorkout {
    readonly id: string;
    readonly name: null | string;
    readonly startedAt: Date;
}

export function listAttention(
    text: TextContext<'lifting'>,
    { missingOutcome, openWorkout, propAccounts }: AttentionSource,
): AttentionEntry[] {
    const entries: AttentionEntry[] = [];
    if (missingOutcome !== undefined) {
        entries.push({ ...missingOutcome, kind: AttentionKind.MissingOutcome });
    }
    if (openWorkout !== undefined) {
        entries.push({
            at: openWorkout.startedAt,
            kind: AttentionKind.UnfinishedWorkout,
            name: workoutName(text, openWorkout),
            workoutId: openWorkout.id,
        });
    }
    const changed = propAccounts.filter(
        ({ planRulesChanged }) => planRulesChanged === true,
    );
    const [first] = changed;
    if (first !== undefined) {
        entries.push({
            accountId: first.id,
            accountLabel: first.label,
            count: changed.length,
            kind: AttentionKind.PlanRulesChanged,
        });
    }
    return entries;
}
