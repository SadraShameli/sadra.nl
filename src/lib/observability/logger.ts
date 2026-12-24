import 'server-only';
import * as Sentry from '@sentry/nextjs';
import pino, { type Logger as PinoLogger } from 'pino';

import {
    MAX_CAUSE_DEPTH,
    redactedFields,
    serializeError,
    withoutSecrets,
} from '~/lib/observability/Redaction';

interface CaptureContext {
    fields?: Fields;
    tag: string;
}

type Fields = Record<string, unknown>;

type Level = 'debug' | 'error' | 'fatal' | 'info' | 'trace' | 'warn';

class AppLogger {
    private readonly pino: PinoLogger;

    constructor(pinoLogger?: PinoLogger) {
        this.pino = pinoLogger ?? buildBaseLogger();
    }

    child(bindings: Fields): AppLogger {
        return new AppLogger(this.pino.child(redactedFields(bindings)));
    }

    debug(message: string, fields?: Fields): void {
        this.pino.debug(redactedFields(fields), withoutSecrets(message));
    }

    error(message: string, fields?: Fields): void {
        this.pino.error(redactedFields(fields), withoutSecrets(message));
    }

    fatal(message: string, fields?: Fields): void {
        this.pino.fatal(redactedFields(fields), withoutSecrets(message));
    }

    info(message: string, fields?: Fields): void {
        this.pino.info(redactedFields(fields), withoutSecrets(message));
    }

    warn(message: string, fields?: Fields): void {
        this.pino.warn(redactedFields(fields), withoutSecrets(message));
    }
}

function buildBaseLogger(): PinoLogger {
    const isDevelopment = process.env.NODE_ENV !== 'production';
    const level = process.env.LOG_LEVEL ?? (isDevelopment ? 'debug' : 'info');

    return pino({
        base: undefined,
        formatters: {
            level: (label) => ({ level: label }),
        },
        level,
        timestamp: pino.stdTimeFunctions.isoTime,
        ...(isDevelopment && {
            transport: {
                options: {
                    colorize: true,
                    ignore: 'pid,hostname',
                    translateTime: 'HH:MM:ss.l',
                },
                target: 'pino-pretty',
            },
        }),
    });
}

export const logger = new AppLogger();

export function captureError(error: unknown, context?: CaptureContext): void {
    const tag = context?.tag ?? 'app';
    const fields = context?.fields ?? {};
    const headline = deepestMessage(error);

    logger.error(`[${tag}] ${headline}`, {
        ...fields,
        err: serializeError(error),
    });

    if (error instanceof Error) {
        Sentry.captureException(error, {
            extra: fields,
            tags: { tag },
        });
    } else {
        Sentry.captureMessage(headline, {
            extra: fields,
            level: 'error',
            tags: { tag },
        });
    }
}

function deepestMessage(error: unknown): string {
    if (!(error instanceof Error)) return withoutSecrets(String(error));
    let cursor: unknown = error;
    let last: string = withoutSecrets(error.message);
    let depth = 0;
    while (
        cursor instanceof Error &&
        cursor.cause !== undefined &&
        cursor.cause !== null &&
        depth < MAX_CAUSE_DEPTH
    ) {
        cursor = cursor.cause;
        if (cursor instanceof Error && cursor.message) {
            last = withoutSecrets(cursor.message);
        }
        depth += 1;
    }
    return last;
}

export type { Fields, Level };
