'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

import {
    AccountPlanIntent,
    type AccountPlanSelection,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountPlanOptions';
import { AccountPlanPicker } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountPlanPicker';
import { EditDialogContent } from '~/components/EditDialogContent';
import { CheckboxCard } from '~/components/ToggleCard';
import { Button } from '~/components/ui/button';
import {
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog';
import { errorMessage } from '~/lib/errorMessage';
import { useText } from '~/lib/i18n/useText';
import {
    type ExternalFirmName,
    upgradeChanges,
    upgradeChangeText,
} from '~/lib/prop-accounts';
import { useTRPC } from '~/trpc/react';

type UpgradableAccount = Parameters<typeof upgradeChanges>[0] & {
    readonly id: string;
    readonly label: string;
};

export function UpgradeDialog({
    account,
    externalFirms,
    onDone,
}: {
    readonly account: UpgradableAccount;
    readonly externalFirms: readonly ExternalFirmName[];
    readonly onDone: () => void;
}) {
    const { t } = useText('propAccountDetail');
    const tCommon = useTranslations('common.actions');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const upgrade = useMutation(
        api.propAccounts.account.upgradeToModeled.mutationOptions(),
    );
    const [selection, setSelection] = useState<AccountPlanSelection | null>(
        null,
    );
    const [isConfirmed, setConfirmed] = useState(false);
    const changes = (
        selection === null ? [] : upgradeChanges(account, selection)
    ).map((change) =>
        t('state.upgrade.change', {
            change: upgradeChangeText(accountsText, change, externalFirms),
        }),
    );
    const requiresConfirmation = changes.length > 0;
    const changesId = 'account-upgrade-changes';
    const submit = async () => {
        if (selection === null) return;
        try {
            await upgrade.mutateAsync({
                ...selection,
                confirmSizeOrFirmChange: requiresConfirmation,
                id: account.id,
            });
            toast.success(t('state.upgrade.done', { account: account.label }));
            onDone();
            await queryClient.invalidateQueries(api.propAccounts.pathFilter());
        } catch (error) {
            toast.error(errorMessage(error));
        }
    };
    return (
        <EditDialogContent
            className="sm:max-w-2xl"
            isDirty={selection !== null}
            isSaving={upgrade.isPending}
            onDiscard={onDone}
        >
            <form
                className="flex flex-col gap-5"
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
                    void submit();
                }}
            >
                <DialogHeader>
                    <DialogTitle>{t('state.upgrade.title')}</DialogTitle>
                    <DialogDescription>
                        {t('state.upgrade.intro')}
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-4">
                    <AccountPlanPicker
                        errors={[]}
                        intent={AccountPlanIntent.ExistingAccount}
                        onChange={(next) => {
                            setSelection(next);
                            setConfirmed(false);
                        }}
                        value={selection}
                    />
                    <p className="text-sm text-ink-muted">
                        {t('state.upgrade.balancesFirst')}
                    </p>
                    {requiresConfirmation && (
                        <>
                            <div
                                className="flex flex-col gap-2 text-sm"
                                id={changesId}
                                role="status"
                            >
                                {changes.map((change, index) => (
                                    <p key={String(index)}>{change}</p>
                                ))}
                            </div>
                            <CheckboxCard
                                aria-describedby={changesId}
                                checked={isConfirmed}
                                id="account-upgrade-confirm"
                                label={t('state.upgrade.confirm')}
                                onCheckedChange={setConfirmed}
                            />
                        </>
                    )}
                </div>
                <DialogFooter>
                    <Button onClick={onDone} type="button" variant="outline">
                        {tCommon('cancel')}
                    </Button>
                    <Button
                        aria-describedby={
                            requiresConfirmation ? changesId : undefined
                        }
                        disabled={
                            selection === null ||
                            upgrade.isPending ||
                            (requiresConfirmation && !isConfirmed)
                        }
                        id="account-upgrade"
                        type="submit"
                    >
                        {t('state.upgrade.submit')}
                    </Button>
                </DialogFooter>
            </form>
        </EditDialogContent>
    );
}
