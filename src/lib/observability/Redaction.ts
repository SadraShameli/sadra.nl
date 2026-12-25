const FILTERED = '[Filtered]';

const BOUND_PARAMETERS = /\nparams: [\s\S]*?(?=\n {4}at |$)/gu;
const RESET_LINK_TOKEN =
    /((?:\/|%2F)reset-password(?:\/|%2F))(?:(?!%3F)[^\s"'#&/?])+/giu;
const SECRET_PARAMETER =
    /((?:[?&]|%3F|%26)(?:access_token|code|id_token|otp|state|token)(?:=|%3D))(?:(?!%26)[^\s"'#&])+/giu;
const SECRET_JSON_FIELD =
    /((?<quote>\\?")(?:current_?password|new_?password|password|otp|token)\k<quote>\s*:\s*\k<quote>)(?:(?!\k<quote>).)*/giu;
const SIGNED_TOKEN = /\beyJ[\w-]+\.[\w-]+\.[\w-]+/gu;

const SECRET_FIELDS: ReadonlySet<string> = new Set([
    'authorization',
    'cookie',
    'currentpassword',
    'newpassword',
    'otp',
    'password',
    'secret',
    'set-cookie',
    'token',
]);

const SDK_INTERNALS = 'sdkProcessingMetadata';

export const MAX_CAUSE_DEPTH = 4;

type Fields = Record<string, unknown>;

interface SerializedError {
    cause?: SerializedError;
    message: string;
    name: string;
    stack?: string;
}

export function redacted<T extends object>(target: T): T {
    const sent = Object.fromEntries(
        Object.entries(target).filter(([key]) => key !== SDK_INTERNALS),
    );
    return Object.assign(target, redactedFields(sent));
}

export function redactedFields(fields: Fields = {}): Fields {
    return redactedEntries(fields, new Set());
}

export function serializeError(
    error: unknown,
    depth = 0,
): SerializedError | { value: string } {
    if (!(error instanceof Error)) {
        return { value: withoutSecrets(String(error)) };
    }
    const serialized: SerializedError = {
        message: withoutSecrets(error.message),
        name: error.name,
        stack:
            error.stack === undefined ? undefined : withoutSecrets(error.stack),
    };
    if (
        depth < MAX_CAUSE_DEPTH &&
        error.cause !== undefined &&
        error.cause !== null
    ) {
        const causeSerialized = serializeError(error.cause, depth + 1);
        if ('message' in causeSerialized) serialized.cause = causeSerialized;
    }
    return serialized;
}

export function withoutKeys(text: string, keys: readonly string[]): string {
    return keys
        .filter((key) => key !== '')
        .toSorted((a, b) => b.length - a.length)
        .flatMap((key) => [
            key,
            JSON.stringify(key).slice(1, -1),
            encodeURIComponent(key),
        ])
        .reduce((shown, key) => shown.replaceAll(key, () => FILTERED), text);
}

export function withoutSecrets(text: string): string {
    return text
        .replace(BOUND_PARAMETERS, '')
        .replace(RESET_LINK_TOKEN, afterPrefix)
        .replace(SECRET_PARAMETER, afterPrefix)
        .replace(SECRET_JSON_FIELD, afterPrefix)
        .replace(SIGNED_TOKEN, () => FILTERED);
}

function afterPrefix(_match: string, prefix: string): string {
    return prefix + FILTERED;
}

function isPresent(value: unknown): boolean {
    return value !== undefined && value !== null;
}

function redactedEntries(fields: object, parents: ReadonlySet<object>): Fields {
    const path = new Set([...parents, fields]);
    const isFailedQuery = 'query' in fields && 'params' in fields;
    return Object.fromEntries(
        Object.entries(fields)
            .filter(([key]) => !isFailedQuery || key !== 'params')
            .map(([key, value]: [string, unknown]) => [
                key,
                isPresent(value) && SECRET_FIELDS.has(key.toLowerCase())
                    ? FILTERED
                    : redactedValue(value, path),
            ]),
    );
}

function redactedValue(value: unknown, parents: ReadonlySet<object>): unknown {
    if (typeof value === 'string') return withoutSecrets(value);
    if (value instanceof Error) return serializeError(value);
    if (value instanceof URL) return withoutSecrets(value.href);
    if (typeof value !== 'object' || value === null || value instanceof Date) {
        return value;
    }
    if (parents.has(value)) return '[Circular]';
    if (Array.isArray(value)) {
        const path = new Set([...parents, value]);
        return value.map((item) => redactedValue(item, path));
    }
    return redactedEntries(value, parents);
}
