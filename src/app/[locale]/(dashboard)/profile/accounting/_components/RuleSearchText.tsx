import { useCallback } from 'react';

import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { readablePatternParts } from '~/lib/accounting/core/rules/ReadablePattern';
import { useText } from '~/lib/i18n/useText';

import { type RuleView } from './RuleFormDialog';

type RuleSearch = Pick<RuleView, 'match' | 'matchType' | 'patternProblem'>;

export function RuleSearchText({ rule }: { readonly rule: RuleSearch }) {
    const { t } = useText('accounting.rules.list');
    const searchTextOf = useRuleSearchText();
    return (
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 font-medium text-ink">
            <span className="min-w-0 wrap-anywhere">{searchTextOf(rule)}</span>
            {rule.matchType === 'regex' && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <span className="inline-flex">
                            <StatusBadge tone={StatusBadgeTone.Quiet}>
                                {t('pattern')}
                            </StatusBadge>
                        </span>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-80 wrap-anywhere whitespace-normal">
                        {rule.match}
                    </TooltipContent>
                </Tooltip>
            )}
            {rule.patternProblem !== null && (
                <StatusBadge tone={StatusBadgeTone.Failed}>
                    {t('needsFix')}
                </StatusBadge>
            )}
        </span>
    );
}

export function useRuleSearchText(): (rule: RuleSearch) => string {
    const { format } = useText('accounting.rules.list');
    return useCallback(
        ({ match, matchType, patternProblem }) => {
            const parts =
                matchType === 'regex' && patternProblem === null
                    ? readablePatternParts(match)
                    : null;
            return parts === null ? match : format.disjunctionList(parts);
        },
        [format],
    );
}
