import type { ErrorEvent } from '@sentry/nextjs';

const BOUND_PARAMETERS = /\nparams: [\s\S]*?(?=\n {4}at |$)/gu;

export function scrubQueryParameters(event: ErrorEvent): ErrorEvent {
    const exceptions = event.exception?.values ?? [];
    for (const exception of exceptions) {
        if (exception.value !== undefined) {
            exception.value = withoutQueryParameters(exception.value);
        }
    }
    const breadcrumbs = event.breadcrumbs ?? [];
    for (const breadcrumb of breadcrumbs) {
        if (breadcrumb.message !== undefined) {
            breadcrumb.message = withoutQueryParameters(breadcrumb.message);
        }
        if (breadcrumb.data !== undefined) {
            breadcrumb.data = scrubbedRecord(breadcrumb.data);
        }
    }
    if (event.message !== undefined) {
        event.message = withoutQueryParameters(event.message);
    }
    if (event.extra !== undefined) {
        event.extra = scrubbedRecord(event.extra);
    }
    return event;
}

export function withoutQueryParameters(text: string): string {
    return text.replace(BOUND_PARAMETERS, '');
}

function scrubbedRecord(record: object): Record<string, unknown> {
    const isFailedQuery = 'query' in record && 'params' in record;
    return Object.fromEntries(
        Object.entries(record)
            .filter(([key]) => !isFailedQuery || key !== 'params')
            .map(([key, value]) => [key, scrubbedValue(value)]),
    );
}

function scrubbedValue(value: unknown): unknown {
    if (typeof value === 'string') return withoutQueryParameters(value);
    if (Array.isArray(value)) return value.map((item) => scrubbedValue(item));
    return typeof value === 'object' && value !== null
        ? scrubbedRecord(value)
        : value;
}
