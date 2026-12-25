import { errorText } from '~/lib/i18n/ErrorText';
import { withoutSecrets } from '~/lib/observability/Redaction';

import { FIRST_SERVER_ERROR, REQUEST_TIMEOUT } from './answerText';
import { ExplainedError } from './ExplainedError';

const FIRST_CLIENT_ERROR = 400;
export const TOO_MANY_REQUESTS = 429;
const MINUTE_MS = 60_000;

export abstract class AccountingProviderError extends ExplainedError {
    protected constructor(
        explanation: string,
        readonly status: number,
        answer?: string,
    ) {
        super(
            explanation,
            answer === undefined
                ? undefined
                : { cause: new Error(withoutSecrets(answer)) },
        );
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
            errorText('accounting.posting.requestLimit', { minutes }),
            TOO_MANY_REQUESTS,
        );
        this.name = 'RateLimitError';
    }
}

export function isRefusedByProvider(error: unknown): boolean {
    return error instanceof AccountingProviderError && error.isRefusal;
}
