import type { PostingAttempt } from '~/lib/accounting/providers/provider';

export function firstAttempt(): PostingAttempt {
    return {
        assertMayCreate: () => Promise.resolve(),
        assertMaySend: () => undefined,
        isResend: false,
    };
}
