'use client';

import { Archive, ArchiveRestore, MoreHorizontal, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '~/components/ui/button';
import { ConfirmDialog, ConfirmTone } from '~/components/ui/confirm-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { useText } from '~/lib/i18n/useText';

import {
    type LifecycleAccount,
    useAccountArchiving,
    useAccountRemoval,
} from './useAccountLifecycle';

enum AskedAction {
    Archive = 'archive',
    Delete = 'delete',
}

export function AccountActionsMenu({
    account,
    onDeleted,
}: {
    readonly account: LifecycleAccount;
    readonly onDeleted: () => void;
}) {
    const { t } = useText('propAccountDetail');
    const commonText = useText('common');
    const archiving = useAccountArchiving();
    const removal = useAccountRemoval(onDeleted);
    const [asked, setAsked] = useState<AskedAction | null>(null);
    const isArchived = account.archivedAt !== null;
    const isPending =
        archiving.isPendingFor(account.id) || removal.isPendingFor(account.id);
    const stopAsking = (isOpen: boolean) => {
        if (!isOpen) setAsked(null);
    };
    return (
        <>
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    <Button
                        aria-label={commonText.t('rowActions.menu', {
                            label: account.label,
                        })}
                        disabled={isPending}
                        size="icon"
                        type="button"
                        variant="outline"
                    >
                        <MoreHorizontal />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-40">
                    <DropdownMenuItem
                        onSelect={() => {
                            if (isArchived) archiving.toggle(account);
                            else setAsked(AskedAction.Archive);
                        }}
                    >
                        {isArchived ? <ArchiveRestore /> : <Archive />}
                        {t(
                            isArchived
                                ? 'accounts.actions.restore'
                                : 'accounts.actions.archive',
                        )}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => {
                            setAsked(AskedAction.Delete);
                        }}
                        variant="destructive"
                    >
                        <Trash2 />
                        {commonText.t('actions.delete')}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <ConfirmDialog
                confirmLabel={t('accounts.actions.archive')}
                description={t('accounts.actions.archiveDescription')}
                onConfirm={() => {
                    archiving.toggle(account);
                }}
                onOpenChange={stopAsking}
                open={asked === AskedAction.Archive}
                title={t('accounts.actions.archiveTitle', {
                    account: account.label,
                })}
                tone={ConfirmTone.Default}
            />
            <ConfirmDialog
                confirmLabel={commonText.t('actions.delete')}
                description={t(
                    isArchived
                        ? 'accounts.actions.deleteArchivedDescription'
                        : 'accounts.actions.deleteDescription',
                )}
                onConfirm={() => {
                    removal.remove(account);
                }}
                onOpenChange={stopAsking}
                open={asked === AskedAction.Delete}
                title={t('accounts.actions.deleteTitle', {
                    account: account.label,
                })}
            />
        </>
    );
}
