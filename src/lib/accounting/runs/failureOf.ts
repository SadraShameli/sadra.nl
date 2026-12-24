import type { RunFailure } from '~/lib/accounting/runs/types';

import { englishErrorText } from '~/lib/accounting/core/ExplainedError';

export function failureOf(message: string): RunFailure {
    const error = englishErrorText(message);
    return error === message ? { error } : { error, errorText: message };
}
