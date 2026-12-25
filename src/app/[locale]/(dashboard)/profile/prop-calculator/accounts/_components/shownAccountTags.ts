import {
    type AccountRow,
    AccountStage,
    AccountTracking,
} from '~/lib/prop-accounts';

type TaggedAccount = Pick<AccountRow, 'stage' | 'tags' | 'tracking'>;

const STAGE_WORDS: Readonly<Record<AccountStage, readonly string[]>> = {
    [AccountStage.Eval]: ['eval', 'evaluation', 'evaluatie'],
    [AccountStage.Funded]: ['funded'],
    [AccountStage.Live]: ['live'],
};

const MONEY_ONLY_WORDS = [
    'alleen geld',
    'alleen kasboek',
    'ledger only',
    'money only',
] as const;

export function shownAccountTags(
    { stage, tags, tracking }: TaggedAccount,
    labels: readonly string[] = [],
): readonly string[] {
    const said = new Set(
        [
            ...STAGE_WORDS[stage],
            ...(tracking === AccountTracking.LedgerOnly
                ? MONEY_ONLY_WORDS
                : []),
            ...labels,
        ].map(wordsOf),
    );
    return tags.filter((tag) => !said.has(wordsOf(tag)));
}

function wordsOf(text: string): string {
    return text
        .toLowerCase()
        .replaceAll(/[\s_-]+/gu, ' ')
        .trim();
}
