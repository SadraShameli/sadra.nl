'use client';

import { replaceEqualDeep, useQuery } from '@tanstack/react-query';
import { memo, type ReactNode, useMemo, useState } from 'react';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { AccountsTableWithValues } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsTable';
import {
    ErrorNoticeTitle,
    FirmListNotice,
    LoadFailuresNotice,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import {
    type AccountValues,
    useAccountValuesWithEngine,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/useAccountValues';
import { InfoNote } from '~/components/InfoNote';
import { type PageTab, PageTabs, UrlPageTabs } from '~/components/PageTabs';
import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    isInvalidStoredRecord,
    PropRecord,
} from '~/lib/schemas/propAccountOutputs';
import { routes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { AlertsCenter } from './AlertsCenter';
import { AttemptEconomicsCard } from './AttemptEconomicsCard';
import { AttemptThroughputCard } from './AttemptThroughputCard';
import { BankrollCard } from './BankrollCard';
import { CapUsageCard } from './CapUsageCard';
import { CostCard } from './CostCard';
import { CushionBoardCard } from './CushionBoardCard';
import { DiversificationCard } from './DiversificationCard';
import { EvSourcesCard } from './EvSourcesCard';
import { ExpectedNetCard } from './ExpectedNetCard';
import { ExposureCard } from './ExposureCard';
import { FirmReturnsCard } from './FirmReturnsCard';
import { FirmsTile } from './FirmsTile';
import { FundedPayoutsCard } from './FundedPayoutsCard';
import { FunnelCard } from './FunnelCard';
import { KpiRow } from './KpiRow';
import { LiveProximityCard } from './LiveProximityCard';
import { NextPayoutCard } from './NextPayoutCard';
import {
    buildOverview,
    loadFailureTitle,
    overviewAccountRequestsOf,
    type OverviewAlerts,
    overviewEngineRequestsOf,
    type OverviewLedgerCards,
    type OverviewModel,
    type OverviewNotice,
    overviewProjectionRequestsOf,
    type OverviewSectionGap,
    OverviewSectionStatus,
    type OverviewSetup,
    overviewValueRequestsOf,
    type OverviewViolations,
    type PortfolioLoad,
    portfolioLoad,
    type PortfolioLoadIssue,
    PortfolioSource,
    staleLoadNoticeOf,
} from './overviewModel';
import { OverviewPanel } from './OverviewPanel';
import {
    OVERVIEW_DEFAULT_TAB,
    OVERVIEW_TAB_PARAMETER,
    OVERVIEW_TABS,
    overviewSectionAnchor,
    OverviewSectionId,
    type OverviewTab,
    overviewTabSections,
} from './overviewSections';
import { type OverviewText } from './OverviewText';
import { PayoutSizesCard } from './PayoutSizesCard';
import { PayoutTimingCard } from './PayoutTimingCard';
import { PooledCapCard } from './PooledCapCard';
import { ProfitConcentrationCard } from './ProfitConcentrationCard';
import { ProjectionCard } from './ProjectionCard';
import { ReadinessBoardCard } from './ReadinessBoardCard';
import { RealizedOutcomesCard } from './RealizedOutcomesCard';
import { RepeatabilityCard } from './RepeatabilityCard';
import { ReplacementCard } from './ReplacementCard';
import { SetupChecklistCard } from './SetupChecklistCard';
import { StatementCard } from './StatementCard';
import { TiltVarianceCard } from './TiltVarianceCard';
import { TimelineCard } from './TimelineCard';
import { PENDING_LOAD, usePendingOverview } from './usePendingOverview';
import { usePortfolioQueries } from './usePortfolioData';
import { ViolationsCard } from './ViolationsCard';

const LEDGER_FREE_SECTIONS = [
    OverviewSectionId.Accounts,
    OverviewSectionId.Alerts,
    OverviewSectionId.Violations,
] as const;

const PENDING_VALUES: AccountValues = {
    boards: null,
    columns: new Map(),
    notice: null,
};

type LedgerFreeSectionId = (typeof LEDGER_FREE_SECTIONS)[number];

export function OverviewView({ userId }: { readonly userId: string }) {
    const text = useText('propOverview');
    const { t } = text;
    const accountsText = useText('propAccounts');
    const engineText = useText('propEngine');
    const toolText = useText('propToolPages');
    const api = useTRPC();
    const load = useOverviewPortfolioData();
    const externalFirmsQuery = useQuery(
        api.propAccounts.externalFirm.list.queryOptions(),
    );
    const externalFirms = externalFirmsQuery.data;
    const today = useTodayIsoDate();
    const engineRequests = useMemo(
        () => [
            ...overviewEngineRequestsOf(load, userId),
            ...overviewProjectionRequestsOf(load, userId),
            ...overviewAccountRequestsOf(load, userId, today),
            ...overviewValueRequestsOf(load, userId),
        ],
        [load, today, userId],
    );
    const { engine, values } = useAccountValuesWithEngine({
        extraRequests: engineRequests,
        userId,
    });
    const model = useStructuralSharing(
        useMemo(
            () =>
                buildOverview(text, accountsText, engineText, toolText, {
                    engine,
                    externalFirms: externalFirms ?? [],
                    load,
                    today,
                    userId,
                }),
            [
                text,
                accountsText,
                engineText,
                toolText,
                engine,
                externalFirms,
                load,
                today,
                userId,
            ],
        ),
    );
    const accountsTable = useMemo(
        () => <AccountsSection values={values} />,
        [values],
    );
    return (
        <div className="flex flex-col gap-8">
            <LoadFailures
                firmsError={
                    externalFirms === undefined
                        ? (externalFirmsQuery.error?.message ?? null)
                        : null
                }
                issues={load.failures}
            />
            <StaleLoads issues={load.stale} />
            {externalFirms !== undefined && (
                <FirmListNotice
                    consequence={t('view.externalFirmsConsequence')}
                    query={externalFirmsQuery}
                />
            )}
            {load.accounts.status === OverviewSectionStatus.Pending && (
                <UrlPageTabs
                    defaultValue={OVERVIEW_DEFAULT_TAB}
                    searchParameter={OVERVIEW_TAB_PARAMETER}
                    tabs={pendingTabs(t)}
                />
            )}
            {model.hasAccounts ? (
                <OverviewSections
                    accountsTable={accountsTable}
                    load={load}
                    model={model}
                    userId={userId}
                />
            ) : (
                load.accounts.status === OverviewSectionStatus.Ready &&
                accountsTable
            )}
        </div>
    );
}

export function PendingOverview() {
    const { t } = useText('propOverview');
    return (
        <div className="contents" inert>
            <PageTabs
                defaultValue={OVERVIEW_DEFAULT_TAB}
                tabs={pendingTabs(t)}
            />
        </div>
    );
}

function AccountsSection({ values }: { readonly values: AccountValues }) {
    return (
        <div
            className={HEADER_SCROLL_MARGIN}
            id={overviewSectionAnchor(OverviewSectionId.Accounts)}
        >
            <AccountsTableWithValues values={values} />
        </div>
    );
}

function AlertsSection({ alerts }: { readonly alerts: OverviewAlerts }) {
    return alerts.kind === OverviewSectionStatus.Ready ? (
        <OverviewPanel section={OverviewSectionId.Alerts}>
            {alerts.accountStatesCaveat !== null && (
                <InfoNote>{alerts.accountStatesCaveat}</InfoNote>
            )}
            <AlertsCenter alerts={alerts.alerts} />
        </OverviewPanel>
    ) : (
        <SectionGapPanel gap={alerts} section={OverviewSectionId.Alerts} />
    );
}

function isLedgerFreeSection(
    section: OverviewSectionId,
): section is LedgerFreeSectionId {
    const ledgerFreeSections: readonly OverviewSectionId[] =
        LEDGER_FREE_SECTIONS;
    return ledgerFreeSections.includes(section);
}

function isSetupShown(setup: OverviewSetup): boolean {
    return (
        setup.kind !== OverviewSectionStatus.Ready || !setup.model.isComplete
    );
}

function LedgerFreeSection({
    accountsTable,
    model,
    section,
}: {
    readonly accountsTable: ReactNode;
    readonly model: OverviewModel;
    readonly section: LedgerFreeSectionId;
}) {
    switch (section) {
        case OverviewSectionId.Accounts: {
            return accountsTable;
        }
        case OverviewSectionId.Alerts: {
            return <AlertsSection alerts={model.alerts} />;
        }
        case OverviewSectionId.Violations: {
            return <ViolationsSummarySection violations={model.violations} />;
        }
    }
}

function LedgerGapSections({
    accountsTable,
    children,
    model,
    tab,
}: {
    readonly accountsTable: ReactNode;
    readonly children: ReactNode;
    readonly model: OverviewModel;
    readonly tab: OverviewTab;
}) {
    return (
        <>
            {overviewTabSections(tab)
                .filter((section) => isLedgerFreeSection(section))
                .map((section) => (
                    <LedgerFreeSection
                        accountsTable={accountsTable}
                        key={section}
                        model={model}
                        section={section}
                    />
                ))}
            {children}
        </>
    );
}

function LoadFailures({
    firmsError,
    issues,
}: {
    readonly firmsError: null | string;
    readonly issues: readonly PortfolioLoadIssue[];
}) {
    const text = useText('propOverview');
    const hasRulebook = issues.some(
        (issue) => issue.source === PortfolioSource.Rulebook,
    );
    return (
        <LoadFailuresNotice
            actions={
                hasRulebook ? (
                    <div className="mt-2">
                        <RulebookRepairLink />
                    </div>
                ) : undefined
            }
            failures={[
                ...issues.map((issue) => ({
                    message: issue.error,
                    title: loadFailureTitle(text, issue),
                })),
                ...(firmsError === null
                    ? []
                    : [
                          {
                              consequence: text.t(
                                  'view.externalFirmsConsequence',
                              ),
                              message: firmsError,
                              title: ErrorNoticeTitle.Firms,
                          },
                      ]),
            ]}
        />
    );
}

function NoticeList({
    notices,
}: {
    readonly notices: readonly OverviewNotice[];
}) {
    const isPending = useIsPagePending();
    return (
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
            {isPending ? (
                <li>
                    <SkeletonText className="w-96" />
                </li>
            ) : (
                notices.map((notice) => (
                    <li key={notice.kind}>{notice.message}</li>
                ))
            )}
        </ul>
    );
}

const OverviewSections = memo(function OverviewSections({
    accountsTable,
    load,
    model,
    userId,
}: {
    readonly accountsTable: ReactNode;
    readonly load: PortfolioLoad;
    readonly model: OverviewModel;
    readonly userId: string;
}) {
    const { t } = useText('propOverview');
    const tabs: readonly PageTab<OverviewTab>[] = OVERVIEW_TABS.map((tab) => ({
        content: (
            <div className="flex flex-col gap-8">
                <OverviewTabSections
                    accountsTable={accountsTable}
                    load={load}
                    model={model}
                    tab={tab}
                    userId={userId}
                />
            </div>
        ),
        label: t(`tab.${tab}`),
        value: tab,
    }));
    return (
        <UrlPageTabs
            defaultValue={OVERVIEW_DEFAULT_TAB}
            searchParameter={OVERVIEW_TAB_PARAMETER}
            tabs={tabs}
        />
    );
});

function OverviewTabSections({
    accountsTable,
    load,
    model,
    tab,
    userId,
}: {
    readonly accountsTable: ReactNode;
    readonly load: PortfolioLoad;
    readonly model: OverviewModel;
    readonly tab: OverviewTab;
    readonly userId: string;
}) {
    const { t } = useText('propOverview');
    const { ledger } = model;
    switch (ledger.kind) {
        case OverviewSectionStatus.Failed: {
            return (
                <LedgerGapSections
                    accountsTable={accountsTable}
                    model={model}
                    tab={tab}
                >
                    <QueryErrorNotice
                        message={ledger.message}
                        title={t('view.ledgerFailedTitle')}
                    />
                </LedgerGapSections>
            );
        }
        case OverviewSectionStatus.Pending: {
            return (
                <>
                    {overviewTabSections(tab).map((section) =>
                        isLedgerFreeSection(section) ? (
                            <LedgerFreeSection
                                accountsTable={accountsTable}
                                key={section}
                                model={model}
                                section={section}
                            />
                        ) : (
                            <PendingSection key={section} section={section} />
                        ),
                    )}
                </>
            );
        }
        case OverviewSectionStatus.Ready: {
            return (
                <>
                    {overviewTabSections(tab)
                        .filter(
                            (section) =>
                                section !== OverviewSectionId.Setup ||
                                isSetupShown(model.setup),
                        )
                        .map((section) => (
                            <ReadySection
                                accountsTable={accountsTable}
                                cards={ledger}
                                key={section}
                                load={load}
                                model={model}
                                section={section}
                                userId={userId}
                            />
                        ))}
                </>
            );
        }
    }
}

function PendingSection({ section }: { readonly section: OverviewSectionId }) {
    return (
        <PendingPage>
            <PendingSections sections={[section]} />
        </PendingPage>
    );
}

function PendingSections({
    sections,
}: {
    readonly sections: readonly OverviewSectionId[];
}) {
    const { cards, model } = usePendingOverview();
    return sections.map((section) => (
        <ReadySection
            accountsTable={<AccountsSection values={PENDING_VALUES} />}
            cards={cards}
            key={section}
            load={PENDING_LOAD}
            model={model}
            section={section}
            userId=""
        />
    ));
}

function pendingTabs(t: OverviewText['t']): readonly PageTab<OverviewTab>[] {
    return OVERVIEW_TABS.map((tab) => ({
        content: (
            <PendingPage>
                <div className="flex flex-col gap-8">
                    <PendingSections sections={overviewTabSections(tab)} />
                </div>
            </PendingPage>
        ),
        label: t(`tab.${tab}`),
        value: tab,
    }));
}

function ReadySection({
    accountsTable,
    cards,
    load,
    model,
    section,
    userId,
}: {
    readonly accountsTable: ReactNode;
    readonly cards: OverviewLedgerCards;
    readonly load: PortfolioLoad;
    readonly model: OverviewModel;
    readonly section: OverviewSectionId;
    readonly userId: string;
}) {
    switch (section) {
        case OverviewSectionId.Accounts:
        case OverviewSectionId.Alerts:
        case OverviewSectionId.Violations: {
            return (
                <LedgerFreeSection
                    accountsTable={accountsTable}
                    model={model}
                    section={section}
                />
            );
        }
        case OverviewSectionId.AttemptEconomics: {
            return <AttemptEconomicsCard model={cards.attemptEconomics} />;
        }
        case OverviewSectionId.AttemptThroughput: {
            return <AttemptThroughputCard model={cards.attemptThroughput} />;
        }
        case OverviewSectionId.Bankroll: {
            return <BankrollCard model={cards.bankroll} />;
        }
        case OverviewSectionId.CapUsage: {
            return <CapUsageCard model={cards.capUsage} />;
        }
        case OverviewSectionId.Costs: {
            return <CostCard model={cards.cost} />;
        }
        case OverviewSectionId.CushionBoard: {
            const { boards } = model;
            return boards.kind === OverviewSectionStatus.Ready ? (
                <CushionBoardCard model={boards.cushion} />
            ) : (
                <SectionGapPanel gap={boards} section={section} />
            );
        }
        case OverviewSectionId.DataNotes: {
            return (
                <OverviewPanel section={section}>
                    <NoticeList notices={cards.notices} />
                </OverviewPanel>
            );
        }
        case OverviewSectionId.Diversification: {
            return <DiversificationCard model={cards.diversification} />;
        }
        case OverviewSectionId.EvSources: {
            const { evSources } = model;
            return evSources.kind === OverviewSectionStatus.Ready ? (
                <EvSourcesCard model={evSources.model} />
            ) : (
                <SectionGapPanel gap={evSources} section={section} />
            );
        }
        case OverviewSectionId.ExpectedNet: {
            return <ExpectedNetCard model={cards.expectedNet} />;
        }
        case OverviewSectionId.Exposure: {
            const { exposure } = model;
            return exposure.kind === OverviewSectionStatus.Ready ? (
                <ExposureCard model={exposure.model} />
            ) : (
                <SectionGapPanel gap={exposure} section={section} />
            );
        }
        case OverviewSectionId.FirmReturns: {
            return <FirmReturnsCard model={cards.firmReturns} />;
        }
        case OverviewSectionId.Firms: {
            return (
                <OverviewPanel section={section}>
                    <FirmsTile load={load} userId={userId} />
                </OverviewPanel>
            );
        }
        case OverviewSectionId.FreshStartProjection: {
            const { projection } = model;
            return projection.kind === OverviewSectionStatus.Ready ? (
                <ProjectionCard model={projection.model} />
            ) : (
                <SectionGapPanel gap={projection} section={section} />
            );
        }
        case OverviewSectionId.FundedPayouts: {
            return <FundedPayoutsCard model={cards.fundedPayouts} />;
        }
        case OverviewSectionId.Funnel: {
            return <FunnelCard model={cards.funnel} />;
        }
        case OverviewSectionId.Kpis: {
            return (
                <OverviewPanel section={section}>
                    <KpiRow kpis={cards.kpis} />
                </OverviewPanel>
            );
        }
        case OverviewSectionId.LiveProximity: {
            return <LiveProximityCard model={cards.liveProximity} />;
        }
        case OverviewSectionId.NextPayout: {
            const { nextPayout } = model;
            return nextPayout.kind === OverviewSectionStatus.Ready ? (
                <NextPayoutCard model={nextPayout.model} />
            ) : (
                <SectionGapPanel gap={nextPayout} section={section} />
            );
        }
        case OverviewSectionId.Outcomes: {
            return <RealizedOutcomesCard model={cards.outcomes} />;
        }
        case OverviewSectionId.PayoutSizes: {
            return <PayoutSizesCard model={cards.payoutSizes} />;
        }
        case OverviewSectionId.PayoutTiming: {
            return <PayoutTimingCard model={cards.payoutTiming} />;
        }
        case OverviewSectionId.PooledCaps: {
            return <PooledCapCard model={cards.pooledCaps} />;
        }
        case OverviewSectionId.ProfitConcentration: {
            const { concentration } = model;
            return concentration.kind === OverviewSectionStatus.Ready ? (
                <ProfitConcentrationCard model={concentration.model} />
            ) : (
                <SectionGapPanel gap={concentration} section={section} />
            );
        }
        case OverviewSectionId.ReadinessBoard: {
            const { boards } = model;
            return boards.kind === OverviewSectionStatus.Ready ? (
                <ReadinessBoardCard model={boards.readiness} />
            ) : (
                <SectionGapPanel gap={boards} section={section} />
            );
        }
        case OverviewSectionId.Repeatability: {
            return <RepeatabilityCard model={cards.repeatability} />;
        }
        case OverviewSectionId.Replacement: {
            return <ReplacementCard model={cards.replacement} />;
        }
        case OverviewSectionId.Setup: {
            return <SetupSection setup={model.setup} />;
        }
        case OverviewSectionId.Statement: {
            return <StatementCard model={cards.statement} />;
        }
        case OverviewSectionId.TiltVariance: {
            return <TiltVarianceCard model={cards.tiltVariance} />;
        }
        case OverviewSectionId.Timeline: {
            return <TimelineCard model={cards.timeline} />;
        }
    }
}

function RulebookRepairLink() {
    const { t } = useText('propOverview');
    const api = useTRPC();
    const { error } = useQuery(api.propAccounts.rulebook.get.queryOptions());
    if (!isInvalidStoredRecord(error, PropRecord.Rulebook)) return null;
    return (
        <Button asChild size="sm" variant="outline">
            <Link href={routes.propCalculator.accounts.rulebook}>
                {t('view.repairRulebook')}
            </Link>
        </Button>
    );
}

function SectionGapPanel({
    gap,
    section,
}: {
    readonly gap: OverviewSectionGap;
    readonly section: OverviewSectionId;
}) {
    switch (gap.kind) {
        case OverviewSectionStatus.Failed: {
            return (
                <OverviewPanel section={section}>
                    <QueryErrorNotice message={gap.message} />
                </OverviewPanel>
            );
        }
        case OverviewSectionStatus.Pending: {
            return <PendingSection section={section} />;
        }
    }
}

function SetupSection({ setup }: { readonly setup: OverviewSetup }) {
    return setup.kind === OverviewSectionStatus.Ready ? (
        <SetupChecklistCard model={setup.model} />
    ) : (
        <SectionGapPanel gap={setup} section={OverviewSectionId.Setup} />
    );
}

function StaleLoads({
    issues,
}: {
    readonly issues: readonly PortfolioLoadIssue[];
}) {
    const text = useText('propOverview');
    if (issues.length === 0) return null;
    return (
        <div className="flex flex-col gap-3">
            {issues.map((issue) => (
                <StatusRow
                    actions={
                        <>
                            {issue.source === PortfolioSource.Rulebook && (
                                <RulebookRepairLink />
                            )}
                            <RetryFailedLoads />
                        </>
                    }
                    detail={staleLoadNoticeOf(text, issue).message}
                    key={issue.source}
                    title={staleLoadNoticeOf(text, issue).title}
                    tone={StatusTone.Warn}
                />
            ))}
        </div>
    );
}

function useOverviewPortfolioData(): PortfolioLoad {
    const api = useTRPC();
    const queries = usePortfolioQueries();
    const { data: firmStatements, error: firmStatementsError } = useQuery(
        api.propAccounts.firmStatement.list.queryOptions(),
    );
    const { data: rounds, error: roundsError } = useQuery(
        api.propAccounts.round.list.queryOptions(),
    );
    return useMemo(
        () =>
            portfolioLoad({
                ...queries,
                [PortfolioSource.FirmStatements]: {
                    data: firmStatements,
                    error: firmStatementsError,
                },
                [PortfolioSource.Rounds]: { data: rounds, error: roundsError },
            }),
        [firmStatements, firmStatementsError, queries, rounds, roundsError],
    );
}

function useStructuralSharing<Value>(value: Value): Value {
    const [shared, setShared] = useState(value);
    const next = useMemo(
        () => replaceEqualDeep(shared, value),
        [shared, value],
    );
    if (next !== shared) setShared(next);
    return next;
}

function ViolationsSummarySection({
    violations,
}: {
    readonly violations: OverviewViolations;
}) {
    return violations.kind === OverviewSectionStatus.Ready ? (
        <ViolationsCard model={violations.model} />
    ) : (
        <SectionGapPanel
            gap={violations}
            section={OverviewSectionId.Violations}
        />
    );
}
