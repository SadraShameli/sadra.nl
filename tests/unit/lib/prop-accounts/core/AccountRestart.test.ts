import { describe, expect, it } from 'vitest';

import {
    AccountEventKind,
    AccountStage,
    hasRestartedAfter,
} from '~/lib/prop-accounts/core';

const EVAL = {
    fundedOn: null,
    purchasedOn: '2026-12-01',
    stage: AccountStage.Eval,
};

const BALANCE = {
    asOf: '2026-12-22',
    createdAt: new Date('2026-12-22T21:00:00Z'),
};

const { Busted, BustReversed, Closed, Reopened } = AccountEventKind;

function isRestarted(
    ...steps: readonly (readonly [AccountEventKind, string])[]
): boolean {
    const events = steps.map(([kind, at]) => ({
        createdAt: new Date(`${at}:00Z`),
        kind,
        occurredOn: at.slice(0, 10),
    }));
    return hasRestartedAfter(
        EVAL,
        { isInstantFunded: false },
        events.toReversed(),
        BALANCE,
    );
}

describe('hasRestartedAfter for an account that is opened again', () => {
    it('counts the reset of a lost eval as a new start', () => {
        expect(
            isRestarted(
                [Busted, '2026-12-22T20:00'],
                [Reopened, '2026-12-23T09:00'],
            ),
        ).toBe(true);
        expect(
            isRestarted(
                [Busted, '2026-12-20T20:00'],
                [Closed, '2026-12-21T09:00'],
                [Reopened, '2026-12-23T09:00'],
            ),
        ).toBe(true);
    });

    it('keeps the balance of an account that was only closed and opened again', () => {
        expect(
            isRestarted(
                [Closed, '2026-12-22T22:00'],
                [Reopened, '2026-12-23T09:00'],
            ),
        ).toBe(false);
    });

    it('keeps the balance when the loss was undone before it was closed and opened', () => {
        expect(
            isRestarted(
                [Busted, '2026-12-20T20:00'],
                [BustReversed, '2026-12-21T09:00'],
                [Closed, '2026-12-22T22:00'],
                [Reopened, '2026-12-23T09:00'],
            ),
        ).toBe(false);
    });

    it('counts a loss for one new start only', () => {
        expect(
            isRestarted(
                [Busted, '2026-12-10T20:00'],
                [Reopened, '2026-12-11T09:00'],
                [Closed, '2026-12-22T22:00'],
                [Reopened, '2026-12-23T09:00'],
            ),
        ).toBe(false);
    });

    it('uses a balance that was entered after the reset', () => {
        expect(
            isRestarted(
                [Busted, '2026-12-22T10:00'],
                [Reopened, '2026-12-22T20:00'],
            ),
        ).toBe(false);
    });
});
