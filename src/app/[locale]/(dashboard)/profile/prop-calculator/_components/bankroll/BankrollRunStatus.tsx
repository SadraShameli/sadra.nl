import { Calculator } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import {
    ToolsWorkerPhase,
    type ToolsWorkerState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useErrorText } from '~/lib/i18n/useText';

interface BankrollRunStatusProperties {
    readonly emptyText: string;
    readonly isRequested: boolean;
    readonly skeleton: ReactNode;
    readonly state: ToolsWorkerState;
}

export function BankrollEmptyResult({ text }: { readonly text: string }) {
    const t = useTranslations('propToolPages.bankroll');
    return (
        <EmptyState
            description={text}
            icon={Calculator}
            size={EmptyStateSize.Compact}
            title={t('emptyTitle')}
        />
    );
}

export function BankrollRunFailure({
    state,
}: {
    readonly state: ToolsWorkerState;
}) {
    const writeError = useErrorText();
    return state.phase === ToolsWorkerPhase.Failed ? (
        <Alert variant="destructive">
            <AlertDescription>{writeError(state.reason)}</AlertDescription>
        </Alert>
    ) : null;
}

export function BankrollRunStatus({
    emptyText,
    isRequested,
    skeleton,
    state,
}: BankrollRunStatusProperties) {
    if (!isRequested) return <BankrollEmptyResult text={emptyText} />;
    return isAwaitingToolsResult(state) ? (
        skeleton
    ) : (
        <BankrollRunFailure state={state} />
    );
}

export function isAwaitingRequestedResult(
    isRequested: boolean,
    state: ToolsWorkerState,
): boolean {
    return isRequested && isAwaitingToolsResult(state);
}

export function isAwaitingToolsResult(state: ToolsWorkerState): boolean {
    return (
        state.phase === ToolsWorkerPhase.Idle ||
        state.phase === ToolsWorkerPhase.Running
    );
}
