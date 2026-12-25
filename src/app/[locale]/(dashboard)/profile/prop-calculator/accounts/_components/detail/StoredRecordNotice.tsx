'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { AccountActionsMenu } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountActionsMenu';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { type LifecycleAccount } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/useAccountLifecycle';
import { type Messages } from '~/lib/i18n/messages';
import { useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    PropRecord,
    type PropRejection,
} from '~/lib/schemas/propAccountOutputs';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { RemoveRecordDialog } from './DetailParts';

export interface StoredRecordIssue {
    readonly message: string;
    readonly rejection: PropRejection;
}

export function StoredRecordNotice({
    account,
    issue,
    onResolved,
}: {
    readonly account: LifecycleAccount;
    readonly issue: StoredRecordIssue;
    readonly onResolved: () => void;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <QueryErrorNotice
            actions={
                <StoredRecordActions
                    account={account}
                    onResolved={onResolved}
                    rejection={issue.rejection}
                />
            }
            message={issue.message}
            title={t('state.storedRecord.title')}
        />
    );
}

function StoredRecordActions({
    account,
    onResolved,
    rejection,
}: {
    readonly account: LifecycleAccount;
    readonly onResolved: () => void;
    readonly rejection: PropRejection;
}) {
    const api = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();
    const removed = {
        onError: (error: { readonly message: string }) => {
            toast.error(error.message);
        },
        onSuccess: () => {
            onResolved();
            return queryClient.invalidateQueries(api.propAccounts.pathFilter());
        },
    };
    const payoutRemoval = useMutation(
        api.propAccounts.payout.remove.mutationOptions(removed),
    );
    const feeRemoval = useMutation(
        api.propAccounts.fee.remove.mutationOptions(removed),
    );
    const snapshotRemoval = useMutation(
        api.propAccounts.snapshot.remove.mutationOptions(removed),
    );
    const { record, recordId } = rejection;
    if (record === null || recordId === null) return null;
    switch (record) {
        case PropRecord.Account: {
            return recordId === account.id ? (
                <div className="mt-2">
                    <AccountActionsMenu
                        account={account}
                        onDeleted={() => {
                            router.push(routes.propCalculator.accounts.index);
                        }}
                    />
                </div>
            ) : null;
        }
        case PropRecord.BankrollTransfer:
        case PropRecord.CopyGroup:
        case PropRecord.Decision:
        case PropRecord.Event:
        case PropRecord.ExternalFirm:
        case PropRecord.FirmEngagement:
        case PropRecord.FirmStatement:
        case PropRecord.Round:
        case PropRecord.Rulebook:
        case PropRecord.Scenario:
        case PropRecord.Violation: {
            return null;
        }
        case PropRecord.Fee: {
            return (
                <StoredRecordRemoval
                    isPending={feeRemoval.isPending}
                    onConfirm={() => {
                        feeRemoval.mutate({ id: recordId });
                    }}
                    record={record}
                />
            );
        }
        case PropRecord.Payout: {
            return (
                <StoredRecordRemoval
                    isPending={payoutRemoval.isPending}
                    onConfirm={() => {
                        payoutRemoval.mutate({ id: recordId });
                    }}
                    record={record}
                />
            );
        }
        case PropRecord.Snapshot: {
            return (
                <StoredRecordRemoval
                    isPending={snapshotRemoval.isPending}
                    onConfirm={() => {
                        snapshotRemoval.mutate({ id: recordId });
                    }}
                    record={record}
                />
            );
        }
    }
}

function StoredRecordRemoval({
    isPending,
    onConfirm,
    record,
}: {
    readonly isPending: boolean;
    readonly onConfirm: () => void;
    readonly record: `${PropRecord}` &
        keyof Messages['propAccountDetail']['state']['storedRecord'];
}) {
    const { t } = useText('propAccountDetail');
    return (
        <div className="mt-2">
            <RemoveRecordDialog
                confirmText={t('state.storedRecord.remove')}
                description={t(`state.storedRecord.${record}.description`)}
                isPending={isPending}
                onConfirm={onConfirm}
                title={t(`state.storedRecord.${record}.title`)}
                triggerLabel={t(`state.storedRecord.${record}.trigger`)}
            />
        </div>
    );
}
