import { type SizingStage as AccountStage } from '~/lib/prop-calculator/advisor';

import {
    accountsMessage,
    type AccountsPart,
    accountsPartText,
    type AccountsText,
    joinedParts,
} from './AccountsMessage';

export { SizingStage as AccountStage } from '~/lib/prop-calculator/advisor';

export interface AccountStageCount {
    readonly count: number;
    readonly stage: AccountStage;
}

export function accountStageBreakdown(
    text: AccountsText,
    counts: readonly AccountStageCount[],
): string {
    return accountsPartText(text, accountStageBreakdownPart(counts));
}

export function accountStageBreakdownPart(
    counts: readonly AccountStageCount[],
): AccountsPart {
    return joinedParts(
        counts.map(({ count, stage }) =>
            accountsMessage(`stageCount.${stage}`, { count }),
        ),
        ', ',
    );
}

export function accountStageLabel(
    text: AccountsText,
    stage: AccountStage,
): string {
    return text.t(`stage.${stage}`);
}
