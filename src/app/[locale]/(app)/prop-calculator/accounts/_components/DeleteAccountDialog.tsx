'use client';

import { Trash2 } from 'lucide-react';

import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { useText } from '~/lib/i18n/useText';

import { useAccountRemoval } from './useAccountLifecycle';

interface DeleteAccountDialogProperties {
    accountId: string;
    label: string;
    onDeleted?: () => void;
}

export function DeleteAccountDialog({
    accountId,
    label,
    onDeleted,
}: DeleteAccountDialogProperties) {
    const { t } = useText('propAccountDetail');
    const commonText = useText('common');
    const removal = useAccountRemoval(onDeleted);

    return (
        <ConfirmDialog
            confirmLabel={commonText.t('actions.delete')}
            description={t('accounts.actions.deleteDescription')}
            onConfirm={() => {
                removal.remove({ id: accountId, label });
            }}
            title={t('accounts.actions.deleteTitle', { account: label })}
        >
            <Button
                aria-label={t('accounts.actions.deleteNamed', {
                    account: label,
                })}
                disabled={removal.isPendingFor(accountId)}
                size="icon"
                variant="ghost"
            >
                <Trash2 />
            </Button>
        </ConfirmDialog>
    );
}
