import { Radar } from 'lucide-react';
import { type ReactNode } from 'react';

import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { EnterBalancesButton } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EnterBalancesButton';
import { DetailList, type DetailListItem } from '~/components/DetailList';
import { MissingValue } from '~/components/MissingValue';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { type LiveContractCaps } from '~/lib/prop-calculator';

import { LiveRulesCardKind, type LiveRulesCardView } from './detailState';

export function LiveRulesCard({ view }: { readonly view: LiveRulesCardView }) {
    const text = useText('propAccountDetail');
    const { format, t } = text;
    const engineText = useText('propEngine');
    switch (view.kind) {
        case LiveRulesCardKind.Modeled: {
            const items: readonly DetailListItem[] = [
                {
                    id: 'drawdown',
                    label: t('state.live.drawdown'),
                    value:
                        view.drawdown === null ? (
                            <MissingValue reason={t('state.live.noRule')} />
                        ) : (
                            t('state.live.drawdownValue', {
                                amount: format.currency(view.drawdown.amount),
                                kind: engineText.t(
                                    `describe.drawdownKind.${view.drawdown.kind}`,
                                ),
                            })
                        ),
                },
                {
                    id: 'daily-loss-limit',
                    label: t('state.live.dailyLossLimit'),
                    value:
                        view.dailyLossLimit === null ? (
                            <MissingValue reason={t('state.live.noRule')} />
                        ) : (
                            format.currency(view.dailyLossLimit)
                        ),
                },
                {
                    id: 'cushion-percent',
                    label: t('state.live.cushionPercent'),
                    value: format.percent(view.cushionPercent, 0),
                },
                {
                    id: 'requires-lock-for-withdrawal',
                    label: t('state.live.requiresLock'),
                    value: t(
                        view.requiresLockForWithdrawal
                            ? 'state.live.yes'
                            : 'state.live.no',
                    ),
                },
                {
                    id: 'payout-share',
                    label: t('state.live.payoutShare'),
                    value: view.payoutShares
                        .map((share) => format.percent(share, 0))
                        .join(' / '),
                },
                {
                    id: 'minimum-payout-request',
                    label: t('state.live.minimumPayout'),
                    value: format.currency(view.minPayoutRequest),
                },
                {
                    id: 'contract-limit',
                    label: t('state.live.contractLimit'),
                    value: contractLimitLabel(text, view.contractLimit),
                },
            ];
            return (
                <div className="flex flex-col gap-4">
                    <DetailList items={items} />
                    {view.isApproximation && (
                        <p className="text-sm text-muted-foreground">
                            {t('state.live.approximation')}
                        </p>
                    )}
                </div>
            );
        }
        case LiveRulesCardKind.NotModeled: {
            return (
                <EmptyState
                    icon={Radar}
                    size={EmptyStateSize.Compact}
                    title={t('state.live.notModeled')}
                />
            );
        }
        case LiveRulesCardKind.Pending: {
            return (
                <EmptyState
                    action={<EnterBalancesButton />}
                    icon={Radar}
                    size={EmptyStateSize.Compact}
                    title={t('state.live.pending')}
                />
            );
        }
    }
}

function contractLimitLabel(
    { t }: AccountDetailText,
    limit: LiveContractCaps,
): ReactNode {
    const parts = [
        limit.minis === null
            ? null
            : t('state.live.minis', { count: String(limit.minis) }),
        limit.micros === null
            ? null
            : t('state.live.micros', { count: String(limit.micros) }),
    ].filter((part) => part !== null);
    return parts.length === 0 ? (
        <MissingValue reason={t('state.live.noRule')} />
    ) : (
        parts.join(' / ')
    );
}
