import { DrizzleQueryError } from 'drizzle-orm/errors';
import pg from 'pg';

type Call = (...parameters: unknown[]) => unknown;

interface QuerySource {
    readonly _: { readonly session: object };
}

const QUOTED_VALUE = /"[\s\S]*"/u;
const FILTERED = '"[Filtered]"';

export function withCleanQueryErrors<Database extends QuerySource>(
    database: Database,
): Database {
    const { session } = database._;
    intercept(session, 'prepareQuery', (prepareQuery) => (...query) => {
        const prepared = objectFrom(prepareQuery(...query));
        for (const method of ['all', 'execute']) {
            intercept(prepared, method, (run) => async (...values) => {
                try {
                    return await run(...values);
                } catch (error) {
                    throw withoutQueryValues(error);
                }
            });
        }
        return prepared;
    });
    intercept(
        session,
        'transaction',
        (transaction) =>
            (work, ...options) =>
                transaction(
                    (inner: QuerySource) =>
                        functionFrom(work)(withCleanQueryErrors(inner)),
                    ...options,
                ),
    );
    return database;
}

export function withoutQueryValues(error: unknown): unknown {
    if (!(error instanceof DrizzleQueryError)) return error;
    changeMessage(error, `Failed query: ${error.query}`);
    error.params = [];
    if (error.cause instanceof pg.DatabaseError) {
        const { cause } = error;
        cause.detail = undefined;
        cause.internalQuery = undefined;
        cause.where = undefined;
        if ((cause.code ?? '').startsWith('22')) {
            changeMessage(
                cause,
                cause.message.replace(QUOTED_VALUE, () => FILTERED),
            );
        }
    }
    return error;
}

function changeMessage(error: Error, message: string): void {
    const previous = error.message;
    error.message = message;
    error.stack = error.stack?.replace(previous, () => message);
}

function functionFrom(value: unknown): Call {
    if (!isFunction(value)) throw new TypeError('Expected a function');
    return value;
}

function intercept(
    target: object,
    name: string,
    wrap: (call: Call) => Call,
): void {
    const method = functionFrom(Reflect.get(target, name));
    Reflect.set(
        target,
        name,
        wrap((...parameters) => method.apply(target, parameters)),
    );
}

function isFunction(value: unknown): value is Call {
    return typeof value === 'function';
}

function objectFrom(value: unknown): object {
    if (typeof value !== 'object' || value === null) {
        throw new TypeError('Expected a prepared query');
    }
    return value;
}
