import { DrizzleQueryError } from 'drizzle-orm/errors';
import pg from 'pg';
import { expect, it } from 'vitest';

import { withoutQueryValues } from '~/server/db/queryErrors';

const SECRET = 'secretvalue5b7e0f2d';

function failure(code: string, message: string): DrizzleQueryError {
    const cause = new pg.DatabaseError(message, 1, 'error');
    cause.code = code;
    cause.constraint = 'sadranl_user_email_unique';
    cause.detail = `Key (email)=(${SECRET}) already exists.`;
    return new DrizzleQueryError(
        'insert into "sadranl_user" ("email") values ($1)',
        [`${SECRET}\n    at ${SECRET}`],
        cause,
    );
}

it('keeps what callers read from a refused insert', () => {
    const message =
        'duplicate key value violates unique constraint "sadranl_user_email_unique"';
    const error = failure('23505', message);
    expect(withoutQueryValues(error)).toBe(error);
    expect(error.cause).toMatchObject({
        code: '23505',
        constraint: 'sadranl_user_email_unique',
        message,
    });
    expect(error.query).toContain('insert into "sadranl_user"');
    expect(error.stack).toContain('queryErrors.test.ts');
    expect(`${error.stack}${JSON.stringify(error)}`).not.toContain(SECRET);
});

it('takes a rejected value out of the message of Postgres', () => {
    const error = failure(
        '22P02',
        `invalid input syntax for type uuid: "${SECRET}"`,
    );
    withoutQueryValues(error);
    expect(error.cause?.message).toBe(
        'invalid input syntax for type uuid: "[Filtered]"',
    );
    expect(error.cause?.stack).not.toContain(SECRET);
});

it('leaves other errors alone', () => {
    const error = new Error('Connection terminated due to connection timeout');
    expect(withoutQueryValues(error)).toBe(error);
    expect(error.message).toBe(
        'Connection terminated due to connection timeout',
    );
});
