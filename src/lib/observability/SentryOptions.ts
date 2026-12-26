import type * as Sentry from '@sentry/nextjs';

import { redacted } from '~/lib/observability/Redaction';

type InitOptions = NonNullable<Parameters<typeof Sentry.init>[0]>;

export const sentryTunnel = { path: '/monitoring' } as const;

const PRODUCTION_TRACE_SAMPLE_RATE = 0.1;
const LOCAL_TRACE_SAMPLE_RATE = 1;

const DATA_COLLECTION = {
    cookies: false,
    databaseQueryData: false,
    frameContextLines: 5,
    genAI: { inputs: false, outputs: false },
    graphQL: { document: false, variables: false },
    httpBodies: [],
    httpHeaders: {
        request: { allow: ['accept', 'content-type', 'host', 'user-agent'] },
        response: { allow: ['content-type'] },
    },
    mcp: { inputs: false, outputs: false },
    queues: false,
    stackFrameVariables: false,
    urlQueryParams: false,
    userInfo: true,
} satisfies Required<NonNullable<InitOptions['dataCollection']>>;

export interface SentryRuntime {
    readonly nodeEnvironment: string | undefined;
}

export function sentryBaseOptions(runtime: SentryRuntime) {
    return {
        beforeSend: (event) => redacted(event),
        beforeSendLog: (log) => redacted(log),
        beforeSendSpan: (span) => redacted(span),
        dataCollection: DATA_COLLECTION,
        environment: runtime.nodeEnvironment,
        tracesSampleRate:
            runtime.nodeEnvironment === 'production'
                ? PRODUCTION_TRACE_SAMPLE_RATE
                : LOCAL_TRACE_SAMPLE_RATE,
    } satisfies InitOptions;
}

export function withAbsoluteFilename(
    frame: Sentry.StackFrame,
): Sentry.StackFrame {
    return {
        ...frame,
        filename: frame.filename?.replace(/^\.\//u, 'app:///'),
    };
}
