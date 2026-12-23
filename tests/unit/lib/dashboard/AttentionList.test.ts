import { describe, expect, it } from 'vitest';

import { listAttention } from '~/lib/dashboard/AttentionList';
import { AttentionKind } from '~/lib/dashboard/overview';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

const ENGLISH = textIn(Locale.English, 'lifting');
const AT = new Date('2026-12-22T16:05:00Z');

describe('listAttention', () => {
    it('is empty when nothing is open', () => {
        expect(
            listAttention(ENGLISH, {
                missingOutcome: undefined,
                openWorkout: undefined,
                propAccounts: [
                    { id: 'a', label: 'A', planRulesChanged: false },
                    { id: 'b', label: 'B', planRulesChanged: null },
                ],
            }),
        ).toEqual([]);
    });

    it('gives one entry per kind', () => {
        expect(
            listAttention(ENGLISH, {
                missingOutcome: { at: AT, count: 3, grade: 'B+' },
                openWorkout: { id: 'w', name: null, startedAt: AT },
                propAccounts: [
                    { id: 'a', label: 'A', planRulesChanged: false },
                    { id: 'b', label: 'B', planRulesChanged: true },
                    { id: 'c', label: 'C', planRulesChanged: true },
                ],
            }),
        ).toEqual([
            {
                at: AT,
                count: 3,
                grade: 'B+',
                kind: AttentionKind.MissingOutcome,
            },
            {
                at: AT,
                kind: AttentionKind.UnfinishedWorkout,
                name: 'Workout',
                workoutId: 'w',
            },
            {
                accountId: 'b',
                accountLabel: 'B',
                count: 2,
                kind: AttentionKind.PlanRulesChanged,
            },
        ]);
    });

    it('names an unnamed workout in the language of the reader', () => {
        const [entry] = listAttention(textIn(Locale.Dutch, 'lifting'), {
            missingOutcome: undefined,
            openWorkout: { id: 'w', name: null, startedAt: AT },
            propAccounts: [],
        });
        expect(entry).toMatchObject({ name: 'Training' });
    });
});
