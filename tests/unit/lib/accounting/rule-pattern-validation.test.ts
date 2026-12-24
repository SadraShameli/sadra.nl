import { describe, expect, it, vi } from 'vitest';

import { errorMessage } from '~/lib/errorMessage';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import { ruleCreateSchema } from '~/lib/schemas/accounting';
import { accountingRouter } from '~/server/api/routers/accounting';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import { createFakeDatabase, writeTable } from '../../server/fakeDatabase';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', async () => {
    const { databaseSchema } = await import('~/server/db/databaseSchema');
    return { ...databaseSchema, db: {} };
});
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));

const inEnglish = errorTextIn(Locale.English);
const ROOT = { user: { email: 'root@x.test', id: 'root-1', role: 'root' } };
const RULE_ID = '7c9e6679-7425-40de-944b-e07fc1f90ae7';
const RULE_TABLE = 'sadranl_accounting_rule';

const VALID_CREATE = {
    credentialId: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
    direction: 'OUT',
    display: 'Bad regex',
    ledger: { id: '1', label: 'Costs' },
    match: '(',
    matchType: 'regex',
    taxCode: 'NONE',
} as const;

async function refusalOf(call: Promise<unknown>): Promise<string> {
    try {
        await call;
    } catch (error) {
        return inEnglish(errorMessage(error));
    }
    throw new Error('The call was meant to be refused');
}

function rulesCaller(match: string) {
    const { database, queries } = createFakeDatabase((query) =>
        query.text.startsWith('select')
            ? [{ id: RULE_ID, match, match_type: 'regex' }]
            : [],
    );
    const caller = createCallerFactory(
        createTRPCRouter({ accounting: accountingRouter }),
    )({ db: database, headers: new Headers(), session: ROOT as never });
    return { queries, rules: caller.accounting.rules };
}

describe('rule pattern validation', () => {
    it('refuses to create a rule whose regular expression does not compile', () => {
        expect(ruleCreateSchema.safeParse(VALID_CREATE).success).toBe(false);
    });

    it.each([
        '(a+)+$',
        String.raw`(\w*)*@`,
        String.raw`^(\d{1,3})+x`,
        '((a+))+$',
        '((a+)b?)+$',
        '(?:(?<name>a+))*$',
        '(a|a)*$',
        '((a|a))+$',
        '(a+){20}$',
        '([)]a+)+$',
        String.raw`(\)a+)+$`,
    ])(
        'refuses %s, whose repeated group can backtrack for minutes',
        (match) => {
            expect(
                ruleCreateSchema.safeParse({ ...VALID_CREATE, match }).success,
            ).toBe(false);
        },
    );

    it.each([
        String.raw`^albert\s+heijn (\d{4}|online)?$`,
        String.raw`^(\d{2} ){3}shop+$`,
        '(apex|topstep) (funding)+',
        '[(a+)]+x',
        String.raw`\(a+\)+`,
        '(?:shop+)?',
    ])('accepts the ordinary merchant regex %s', (match) => {
        expect(
            ruleCreateSchema.safeParse({ ...VALID_CREATE, match }).success,
        ).toBe(true);
    });

    it('still accepts a parenthesis as a plain contains pattern', () => {
        expect(
            ruleCreateSchema.safeParse({
                ...VALID_CREATE,
                matchType: 'contains',
            }).success,
        ).toBe(true);
    });

    it('refuses an update that leaves a stored regex rule with an invalid pattern', async () => {
        const { database, queries } = createFakeDatabase((query) =>
            query.text.startsWith('select')
                ? [{ match: 'coffee', match_type: 'regex' }]
                : [],
        );
        const caller = createCallerFactory(
            createTRPCRouter({ accounting: accountingRouter }),
        )({ db: database, headers: new Headers(), session: ROOT as never });

        await expect(
            caller.accounting.rules.update({ id: RULE_ID, match: '(' }),
        ).rejects.toThrow();
        expect(queries.some((query) => writeTable(query) === RULE_TABLE)).toBe(
            false,
        );
    });

    it('saves the other fields of a stored rule whose pattern is refused now', async () => {
        const { queries, rules } = rulesCaller('(a|b)+');

        await rules.update({
            display: 'Renamed',
            id: RULE_ID,
            match: '(a|b)+',
            matchType: 'regex',
        });

        expect(queries.at(-1)?.text).toMatch(/^update/u);
        expect(queries.at(-1)?.params).toContain('Renamed');
    });

    it('explains why a changed pattern is refused', async () => {
        const { rules } = rulesCaller('(a|b)+');

        expect(
            await refusalOf(rules.update({ id: RULE_ID, match: '(a|c)+' })),
        ).toContain('repeats a group');
        expect(
            await refusalOf(rules.update({ id: RULE_ID, match: '(' })),
        ).toContain('not a valid regular expression');
    });

    it('lists the reason next to a stored rule whose pattern has to change', async () => {
        const [refused] = await rulesCaller('(a|b)+').rules.list({
            credentialId: VALID_CREATE.credentialId,
        });
        const [accepted] = await rulesCaller('^shop').rules.list({
            credentialId: VALID_CREATE.credentialId,
        });

        expect(inEnglish(refused?.patternProblem ?? '')).toContain(
            'repeats a group',
        );
        expect(accepted).toMatchObject({ patternProblem: null });
    });

    it('does not run a refused pattern in the preview', async () => {
        const { queries, rules } = rulesCaller('^shop');

        const refusal = await refusalOf(
            rules.backtest({
                credentialId: VALID_CREATE.credentialId,
                direction: 'OUT',
                from: '2026-01-01',
                match: '(a+)+$',
                matchType: 'regex',
                to: '2026-02-01',
            }),
        );
        expect(refusal).toContain('repeats a group');
        expect(queries).toEqual([]);
    });
});
