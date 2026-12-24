import { Gauge } from 'lucide-react';

import { missingCushionReason } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountStateReasonText';
import { EnterBalancesButton } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EnterBalancesButton';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { MissingValue } from '~/components/MissingValue';
import { StatStrip } from '~/components/StatStrip';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import {
    AssumptionKind,
    assumptionText,
    ReconstructedLiveKind,
    type SnapshotPlausibilityIssue,
} from '~/lib/prop-calculator/advisor';

import { StateCardKind, type StateCardView } from './detailState';

export function StateCard({ view }: { readonly view: StateCardView }) {
    const { format, t } = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const engineText = useText('propEngine');
    switch (view.kind) {
        case StateCardKind.NoSnapshot: {
            return (
                <EmptyState
                    action={<EnterBalancesButton />}
                    description={t('state.empty.description')}
                    icon={Gauge}
                    size={EmptyStateSize.Compact}
                    title={t('state.empty.title')}
                />
            );
        }
        case StateCardKind.PeakRequired: {
            return (
                <div className="flex flex-col gap-2 text-sm">
                    <QueryErrorNotice message={view.message} />
                    <IssueList issues={view.issues} />
                </div>
            );
        }
        case StateCardKind.Ready: {
            const floorLock = floorAndLock(view);
            const { cushion } = view.account;
            return (
                <div className="flex flex-col gap-4">
                    <p className="text-sm text-muted-foreground">
                        {t('state.asOf', { date: format.date(view.asOf) })}
                    </p>
                    <StatStrip
                        items={[
                            {
                                id: 'floor',
                                label: t('state.floor'),
                                value:
                                    floorLock === null ? (
                                        <MissingValue
                                            reason={t('state.liveNotModeled')}
                                        />
                                    ) : (
                                        format.currency(floorLock.floor)
                                    ),
                            },
                            {
                                id: 'lock',
                                label: t('state.lock'),
                                value:
                                    floorLock === null ? (
                                        <MissingValue
                                            reason={t('state.liveNotModeled')}
                                        />
                                    ) : (
                                        t(
                                            floorLock.locked
                                                ? 'state.locked'
                                                : 'state.notLocked',
                                        )
                                    ),
                            },
                            {
                                id: 'cushion',
                                label: t('state.cushion'),
                                value:
                                    cushion === null ? (
                                        <MissingValue
                                            reason={missingCushionReason(
                                                accountsText,
                                                view.account.pendingPayouts,
                                            )}
                                        />
                                    ) : (
                                        format.currency(cushion)
                                    ),
                            },
                        ]}
                    />
                    {view.account.assumptions.length > 0 && (
                        <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                            {view.account.assumptions
                                .filter(
                                    (assumption) =>
                                        assumption.kind !==
                                        AssumptionKind.SizingRule,
                                )
                                .map((assumption) => (
                                    <li key={assumption.kind}>
                                        {assumptionText(engineText, assumption)}
                                    </li>
                                ))}
                        </ul>
                    )}
                    <IssueList issues={view.issues} />
                </div>
            );
        }
    }
}

function floorAndLock(
    account: StateCardView & { readonly kind: StateCardKind.Ready },
): null | { readonly floor: number; readonly locked: boolean } {
    const { account: reconstructed } = account;
    if (reconstructed.kind === ReconstructedLiveKind.Live) {
        return reconstructed.state === null
            ? null
            : {
                  floor: reconstructed.state.threshold,
                  locked: reconstructed.state.thresholdLocked,
              };
    }
    return {
        floor: reconstructed.state.threshold,
        locked: reconstructed.state.thresholdLocked,
    };
}

function IssueList({
    issues,
}: {
    readonly issues: readonly SnapshotPlausibilityIssue[];
}) {
    const { writeError } = useText('propAccountDetail');
    if (issues.length === 0) return null;
    return (
        <ul className="flex flex-col gap-1 text-sm">
            {issues.map((issue) => (
                <li key={`${issue.field}-${issue.kind}`}>
                    <WarningNote>{writeError(issue.message)}</WarningNote>
                </li>
            ))}
        </ul>
    );
}
