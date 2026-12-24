'use client';

import { useQuery } from '@tanstack/react-query';
import { type ReactNode, useMemo } from 'react';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import {
    EngagementsErrorNotice,
    JournalErrorNotice,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { PortfolioLedger } from '~/lib/prop-accounts';
import { ALL_JOURNAL_DAYS } from '~/lib/prop-accounts/edge';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import {
    type FirmsTileModel,
    firmsTileModelOf,
    ledgerOrDateFailure,
    OverviewSectionStatus,
    type PortfolioLoad,
} from './overviewModel';

export function FirmsTile(properties: {
    readonly load: PortfolioLoad;
    readonly userId: string;
}) {
    return useIsPagePending() ? (
        <FirmsSummary model={null} />
    ) : (
        <LoadedFirmsTile {...properties} />
    );
}

function FirmsSummary({
    children,
    model,
}: {
    readonly children?: ReactNode;
    readonly model: FirmsTileModel | null;
}) {
    const { t } = useText('propOverview');
    return (
        <div className="flex flex-col gap-3">
            <StatStrip
                isLoading={model === null}
                items={[
                    {
                        id: 'firms-used',
                        label: t('firms.used'),
                        value: model?.firmsUsed,
                    },
                    {
                        id: 'active',
                        label: t('firms.active'),
                        value: model?.activeFirms,
                    },
                    {
                        id: 'sent-live',
                        label: t('firms.sentLive'),
                        value: model?.sentLive,
                    },
                    {
                        caption:
                            model !== null && model.unmetConditions > 0
                                ? t('firms.unmet', {
                                      count: String(model.unmetConditions),
                                  })
                                : undefined,
                        id: 'scale-gate',
                        label: t('firms.scaleGate'),
                        value: <Badge>{model?.scaleGateLabel}</Badge>,
                    },
                ]}
            />
            {children}
            <Button asChild className="self-start" size="sm" variant="outline">
                <Link href={routes.propCalculator.accounts.firms}>
                    {t('firms.openRoster')}
                </Link>
            </Button>
        </div>
    );
}

function LoadedFirmsTile({
    load,
    userId,
}: {
    readonly load: PortfolioLoad;
    readonly userId: string;
}) {
    const { t } = useText('propOverview');
    const accountsText = useText('propAccounts');
    const api = useTRPC();
    const engagementsQuery = useQuery(
        api.propAccounts.firmEngagement.list.queryOptions(),
    );
    const edgeQuery = useQuery(
        api.propAccounts.edge.summary.queryOptions(ALL_JOURNAL_DAYS),
    );
    const today = useTodayIsoDate();
    const engagements = engagementsQuery.data;
    const trades = edgeQuery.data?.summary.sampleSize ?? 0;
    const { ledger, sampleThresholds } = load;
    const computed = useMemo(
        () =>
            ledger.status === OverviewSectionStatus.Ready
                ? ledgerOrDateFailure(() =>
                      firmsTileModelOf(accountsText, {
                          asOf: today,
                          ledger: PortfolioLedger.fromRows(userId, {
                              ...ledger.rows,
                              firmEngagements: engagements ?? [],
                          }),
                          thresholds: sampleThresholds,
                          trades,
                      }),
                  )
                : null,
        [
            accountsText,
            engagements,
            ledger,
            sampleThresholds,
            today,
            trades,
            userId,
        ],
    );
    if (
        computed === null ||
        engagementsQuery.isPending ||
        edgeQuery.isPending
    ) {
        return <FirmsSummary model={null} />;
    }
    if (computed.kind !== OverviewSectionStatus.Ready) {
        return (
            <QueryErrorNotice
                message={computed.message}
                title={t('firms.failedTitle')}
            />
        );
    }
    return (
        <FirmsSummary model={computed.value}>
            {engagementsQuery.isError && engagements === undefined && (
                <EngagementsErrorNotice
                    message={engagementsQuery.error.message}
                />
            )}
            {edgeQuery.isError && edgeQuery.data === undefined && (
                <JournalErrorNotice message={edgeQuery.error.message} />
            )}
        </FirmsSummary>
    );
}
