'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { riskAmountText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/riskAmountText';
import { Button } from '~/components/ui/button';
import { ConfirmDialog, ConfirmTone } from '~/components/ui/confirm-dialog';
import { errorMessage } from '~/lib/errorMessage';
import { useText } from '~/lib/i18n/useText';
import { useTRPC } from '~/trpc/react';

import { type DecisionRow, type DecisionSuggestion } from './DecisionLog';

export function AcceptRiskButton({
    accountId,
    decidedOn,
    decisions,
    risk,
    suggestion,
}: {
    readonly accountId: string;
    readonly decidedOn: string;
    readonly decisions: readonly DecisionRow[] | undefined;
    readonly risk: null | number;
    readonly suggestion: DecisionSuggestion | null;
}) {
    const { format, t } = useText('propAccountDetail');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const create = useMutation(
        api.propAccounts.decision.create.mutationOptions({
            onError: (error) => {
                toast.error(errorMessage(error));
            },
            onSuccess: () => {
                toast.success(t('advicePanel.decisions.accepted'));
                return queryClient.invalidateQueries(
                    api.propAccounts.decision.pathFilter(),
                );
            },
        }),
    );
    if (risk === null || risk <= 0) return null;
    const amount = riskAmountText(format, risk);
    const isAccepted =
        suggestion !== null &&
        isSuggestionAccepted(suggestion, decisions ?? []);
    return (
        <ConfirmDialog
            confirmLabel={t('advicePanel.decisions.accept', { risk: amount })}
            description={t('advicePanel.decisions.acceptDescription')}
            onConfirm={() => {
                if (suggestion === null) return;
                create.mutate({
                    acceptedRiskCents: suggestion.acceptedRiskCents,
                    acceptedRungsCents: [...suggestion.acceptedRungsCents],
                    accountId,
                    decidedOn,
                    headlineRiskCents: suggestion.headlineRiskCents,
                    note: null,
                    snapshotId: suggestion.snapshotId,
                    source: suggestion.source,
                    stage: suggestion.stage,
                });
            }}
            title={t('advicePanel.decisions.acceptTitle', { risk: amount })}
            tone={ConfirmTone.Default}
        >
            <Button
                disabled={
                    suggestion === null ||
                    decisions === undefined ||
                    isAccepted ||
                    create.isPending
                }
                size="sm"
                type="button"
                variant="outline"
            >
                {isAccepted
                    ? t('advicePanel.decisions.alreadyAccepted')
                    : t('advicePanel.decisions.accept', { risk: amount })}
            </Button>
        </ConfirmDialog>
    );
}

function isSuggestionAccepted(
    suggestion: DecisionSuggestion,
    decisions: readonly DecisionRow[],
): boolean {
    return (
        suggestion.snapshotId !== null &&
        decisions.some(
            (decision) =>
                decision.snapshotId === suggestion.snapshotId &&
                decision.acceptedRungsCents.length ===
                    suggestion.acceptedRungsCents.length &&
                decision.acceptedRungsCents.every(
                    (cents, index) =>
                        cents === suggestion.acceptedRungsCents[index],
                ),
        )
    );
}
