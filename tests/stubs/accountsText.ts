import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { type AccountsPart, accountsPartText } from '~/lib/prop-accounts/core';

import { englishErrorText } from './engineText';

export const ACCOUNTS_TEXT = textIn(Locale.English, 'propAccounts');

export const DUTCH_ACCOUNTS_TEXT = textIn(Locale.Dutch, 'propAccounts');

export function englishIssues<Issue extends { readonly message: string }>(
    issues: readonly Issue[],
): Issue[] {
    return issues.map((issue) => ({
        ...issue,
        message: englishErrorText(issue.message),
    }));
}

export function englishPart(part: AccountsPart): string {
    return accountsPartText(ACCOUNTS_TEXT, part);
}
