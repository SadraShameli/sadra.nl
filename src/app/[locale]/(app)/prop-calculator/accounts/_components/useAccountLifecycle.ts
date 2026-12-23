'use client';

import { matchQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useText } from '~/lib/i18n/useText';
import { useTRPC } from '~/trpc/react';

export interface LifecycleAccount {
    readonly archivedAt: Date | null;
    readonly id: string;
    readonly label: string;
}

interface AccountArchiving {
    readonly isPendingFor: (accountId: string) => boolean;
    readonly toggle: (account: LifecycleAccount) => void;
}

interface AccountRemoval {
    readonly isPendingFor: (accountId: string) => boolean;
    readonly remove: (account: Pick<LifecycleAccount, 'id' | 'label'>) => void;
}

export function useAccountArchiving(): AccountArchiving {
    const { t } = useText('propAccountDetail');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const invalidate = () =>
        queryClient.invalidateQueries(api.propAccounts.account.pathFilter());
    const archive = useMutation(
        api.propAccounts.account.archive.mutationOptions({
            onError: reportError,
            onSuccess: invalidate,
        }),
    );
    const unarchive = useMutation(
        api.propAccounts.account.unarchive.mutationOptions({
            onError: reportError,
            onSuccess: invalidate,
        }),
    );
    return {
        isPendingFor: (accountId) =>
            (archive.isPending && archive.variables.id === accountId) ||
            (unarchive.isPending && unarchive.variables.id === accountId),
        toggle: (account) => {
            if (account.archivedAt === null) {
                archive.mutate(
                    { id: account.id },
                    {
                        onSuccess: () => {
                            toast.success(
                                t('accounts.toast.archived', {
                                    account: account.label,
                                }),
                            );
                        },
                    },
                );
                return;
            }
            unarchive.mutate(
                { id: account.id },
                {
                    onSuccess: () => {
                        toast.success(
                            t('accounts.toast.restored', {
                                account: account.label,
                            }),
                        );
                    },
                },
            );
        },
    };
}

export function useAccountRemoval(onDeleted?: () => void): AccountRemoval {
    const { t } = useText('propAccountDetail');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const removal = useMutation(
        api.propAccounts.account.remove.mutationOptions({
            onError: (error) => {
                toast.error(error.message);
            },
            onSuccess: async (_result, { id }) => {
                const deletedAccount = {
                    queryKey: api.propAccounts.account.get.queryKey({ id }),
                };
                await queryClient.cancelQueries(
                    api.propAccounts.account.get.queryFilter({ id }),
                );
                await queryClient.invalidateQueries(
                    api.propAccounts.pathFilter({
                        predicate: (query) =>
                            !matchQuery(deletedAccount, query),
                    }),
                );
                onDeleted?.();
            },
        }),
    );
    return {
        isPendingFor: (accountId) =>
            removal.isPending && removal.variables.id === accountId,
        remove: (account) => {
            removal.mutate(
                { id: account.id },
                {
                    onSuccess: () => {
                        toast.success(
                            t('accounts.toast.deleted', {
                                account: account.label,
                            }),
                        );
                    },
                },
            );
        },
    };
}

function reportError(error: { readonly message: string }): void {
    toast.error(error.message);
}
