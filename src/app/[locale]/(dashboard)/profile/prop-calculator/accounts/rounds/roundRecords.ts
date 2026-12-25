import { type RouterOutputs } from '~/trpc/react';

export type RoundAccount =
    RouterOutputs['propAccounts']['account']['list'][number];

export type StoredRound =
    RouterOutputs['propAccounts']['round']['list'][number];

export function roundAccountsToChoose(
    accounts: readonly RoundAccount[],
    round: null | StoredRound,
    suggestedIds: readonly string[],
): readonly RoundAccount[] {
    return accounts.filter((account) =>
        account.roundId === null
            ? suggestedIds.includes(account.id) ||
              (account.archivedAt === null && round?.closedOn == null)
            : account.roundId === round?.id,
    );
}

export function roundMemberIds(
    accounts: readonly RoundAccount[],
    round: StoredRound,
): readonly string[] {
    return accounts
        .filter((account) => account.roundId === round.id)
        .map((account) => account.id);
}
