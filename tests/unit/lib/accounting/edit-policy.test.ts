import { describe, expect, it } from 'vitest';

import type { RunOutcome, RunStatus } from '~/lib/accounting/runs/types';

import { bookingLock } from '~/lib/accounting/runs/edit-policy';
import { isUnconfirmedRun } from '~/lib/accounting/runs/outcomes';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';

const MINUTE = 60_000;
const inEnglish = errorTextIn(Locale.English);

function lockOf(
    status: RunStatus,
    outcomes: Record<string, RunOutcome> = {},
    idleMinutes = 0,
): null | string {
    const updatedAt = new Date(Date.now() - idleMinutes * MINUTE);
    const lock = bookingLock({ outcomes, status, updatedAt }, 't-1');
    return lock === null ? null : inEnglish(lock);
}

describe('bookingLock', () => {
    it('allows editing any booking on a planned run', () => {
        expect(lockOf('planned')).toBeNull();
    });

    it('blocks editing while a run is actively posting', () => {
        expect(lockOf('posting')).toContain('being posted right now');
    });

    it('blocks editing on an interrupted run and says how to continue', () => {
        expect(lockOf('posting', {}, 16)).toContain('Continue the import');
    });

    it('blocks editing on a fully posted run', () => {
        expect(lockOf('posted')).toContain('Already posted');
    });

    it('allows editing a not-yet-posted booking on a partial run', () => {
        expect(lockOf('partial', { 't-2': { status: 'posted' } })).toBeNull();
    });

    it('blocks editing a booking that already posted on a partial run', () => {
        expect(lockOf('partial', { 't-1': { status: 'posted' } })).toContain(
            'Already posted',
        );
    });

    it('allows editing a previously failed booking so it can be fixed and retried', () => {
        expect(
            lockOf('failed', { 't-1': { error: 'boom', status: 'failed' } }),
        ).toBeNull();
    });

    it('blocks editing a booking that may already be posted', () => {
        expect(
            lockOf('failed', {
                't-1': { mayBePosted: true, status: 'failed' },
            }),
        ).toContain('may already be posted');
    });
});

describe('isUnconfirmedRun', () => {
    const refused = { error: 'x', status: 'failed' } as const;
    const unsure = { ...refused, mayBePosted: true } as const;

    it.each([
        ['every booking was refused', 'failed', { a: refused }, false],
        ['a booking may be posted', 'failed', { a: refused, b: unsure }, true],
        ['part of it is posted', 'partial', { b: unsure }, false],
    ] as const)('knows when %s', (_name, status, outcomes, isUnconfirmed) => {
        expect(isUnconfirmedRun({ outcomes, status })).toBe(isUnconfirmed);
    });
});
