'use client';

import { withoutRawAnswers } from '~/lib/accounting/runs/withoutRawAnswers';
import { sentenceOf } from '~/lib/i18n/sentenceOf';
import { useErrorText } from '~/lib/i18n/useText';

export function useFailureText(): (reason: string) => string {
    const translateError = useErrorText();
    return (reason) =>
        sentenceOf(withoutRawAnswers(translateError(reason), translateError));
}
