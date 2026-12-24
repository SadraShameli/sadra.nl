import { errorText } from '~/lib/i18n/ErrorText';

import { ExplainedError } from './ExplainedError';

const FIRST_CLIENT_ERROR = 400;
const REQUEST_TIMEOUT = 408;
export const TOO_MANY_REQUESTS = 429;
const FIRST_SERVER_ERROR = 500;
const MINUTE_MS = 60_000;

export abstract class AccountingProviderError extends ExplainedError {
    protected constructor(
        explanation: string,
        readonly status: number,
    ) {
        super(explanation);
    }

    get isRefusal(): boolean {
        return (
            this.status >= FIRST_CLIENT_ERROR &&
            this.status < FIRST_SERVER_ERROR &&
            this.status !== REQUEST_TIMEOUT
        );
    }
}

export class RateLimitError extends AccountingProviderError {
    constructor(retryAfterMs: number) {
        const minutes = Math.max(1, Math.ceil(retryAfterMs / MINUTE_MS));
        super(
            errorText('accounting.posting.requestLimit', {
                minutes: String(minutes),
            }),
            TOO_MANY_REQUESTS,
        );
        this.name = 'RateLimitError';
    }
}

export function isRefusedByProvider(error: unknown): boolean {
    return error instanceof AccountingProviderError && error.isRefusal;
}
