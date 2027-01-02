'use client';

import { replaceEqualDeep, useQuery } from '@tanstack/react-query';
import { memo, type ReactNode, useMemo, useState } from 'react';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { AccountsTableWithValues } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountsTable';
import { useLastFigures } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/useLastFigures';
import {
    ErrorNoticeTitle,
    FirmListNotice,
    LoadFailuresNotice,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import {
    type AccountValues,
    hasPendingValues,
    useAccountValuesWithEngine,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/useAccountValues';
import { InfoNote } from '~/components/InfoNote';
import {
    type PageTab,
    PendingUrlPageTabs,
    UrlPageTabs,
} from '~/components/PageTabs';
import { PendingPage } from '~/components/PendingPage';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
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
import { CostCard } from './CostCard';
import { CushionBoardCard } from './CushionBoardCard';
import { DiversificationCard } from './DiversificationCard';
import { EvSourcesCard } from './EvSourcesCard';
import { ExpectedNetCard } from './ExpectedNetCard';
import { ExposureCard } from './ExposureCard';
import { FiguresRunProvider } from './FiguresState';
import { FirmReturnsCard } from './FirmReturnsCard';
import { FundedPayoutsCard } from './FundedPayoutsCard';
import { FunnelCard } from './FunnelCard';
import { KpiRow } from './KpiRow';
import {
    finishedOverviewOf,
    isOverviewRunning,
    lastOverviewSchema,
    withLastColumns,
    withLastOverview,
} from './lastOverviewFigures';
import { hasLiveProximity, LiveProximityCard } from './LiveProximityCard';
import { NextPayoutCard } from './NextPayoutCard';
import {
    buildOverview,
    loadFailureTitle,
    overviewAccountRequestsOf,
    overviewEngineRequestsOf,
    type OverviewLedgerCards,
    type OverviewModel,
    type OverviewNotice,
    OverviewNoticeKind,
    overviewProjectionRequestsOf,
    type OverviewSetup,
    overviewValueRequestsOf,
    type OverviewViolations,
    staleLoadNoticeOf,
} from './overviewModel';
import { InfoLines, OverviewPanel } from './OverviewPanel';
import {
    OVERVIEW_DEFAULT_TAB,
    OVERVIEW_TAB_PARAMETER,
    OVERVIEW_TABS,
    overviewSectionAnchor,
    OverviewSectionId,
    type OverviewTab,
    overviewTabSections,
    pendingTabSections,
} from './overviewSections';
import type { OverviewText } from './OverviewText';
import { PayoutSizesCard } from './PayoutSizesCard';
import { PayoutTimingCard } from './PayoutTimingCard';
import { PooledCapCard } from './PooledCapCard';
import type { OverviewAlerts, OverviewSectionGap } from './portfolioAlerts';
import {
    OverviewSectionStatus,
    type PortfolioLoad,
    portfolioLoad,
    type PortfolioLoadIssue,
    PortfolioSource,
} from './portfolioLoad';
import { ProfitConcentrationCard } from './ProfitConcentrationCard';
import { ProjectionCard } from './ProjectionCard';
import { ReadinessBoardCard } from './ReadinessBoardCard';
import { RealizedOutcomesCard } from './RealizedOutcomesCard';
import { RepeatabilityCard } from './RepeatabilityCard';
import { SetupChecklistCard } from './SetupChecklistCard';
import { StatementCard } from './StatementCard';
import { TiltVarianceCard, violatedRowsOf } from './TiltVarianceCard';
import { TimelineCard } from './TimelineCard';
import { usePendingOverview } from './usePendingOverview';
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

const FIRM_NOTICES: ReadonlySet<OverviewNoticeKind> = new Set([
    OverviewNoticeKind.LedgerOnlyAccounts,
    OverviewNoticeKind.UnresolvedAccounts,
]);

const SLOT_NOTICES: ReadonlySet<OverviewNoticeKind> = new Set([
    OverviewNoticeKind.UnallocatedNet,
    OverviewNoticeKind.UnmeasuredSlots,
]);

const TIMELINE_NOTICES: ReadonlySet<OverviewNoticeKind> = new Set([
    OverviewNoticeKind.EventWindow,
]);

const REPAIR_NOTICES: ReadonlySet<OverviewNoticeKind> = new Set([
    OverviewNoticeKind.CorruptTags,
    OverviewNoticeKind.ReadIssues,
    OverviewNoticeKind.RejectedEvents,
    OverviewNoticeKind.TimelineMismatch,
    OverviewNoticeKind.UndatedPaidPayouts,
    OverviewNoticeKind.UnmatchedRows,
]);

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
            ...overviewValueRequestsOf(load, userId, today),
        ],
        [load, today, userId],
    );
    const { engine, values } = useAccountValuesWithEngine({
        extraRequests: engineRequests,
        userId,
    });
    const inputs = useMemo(
        () => ({ externalFirms: externalFirms ?? [], load, today, userId }),
        [externalFirms, load, today, userId],
    );
    const calculated = useMemo(
        () =>
            buildOverview(text, accountsText, engineText, toolText, {
                ...inputs,
                engine,
            }),
        [text, accountsText, engineText, toolText, engine, inputs],
    );
    const isRunning = hasPendingValues(values) || isOverviewRunning(calculated);
    const finished = useMemo(
        () =>
            isRunning ||
            engine.failure !== null ||
            calculated.ledger.kind !== OverviewSectionStatus.Ready
                ? null
                : finishedOverviewOf(
                      calculated,
                      values.columns,
                      buildOverview(
                          text,
                          accountsText,
                          engineText,
                          toolText,
                          inputs,
                      ),
                  ),
        [
            accountsText,
            calculated,
            engine.failure,
            engineText,
            inputs,
            isRunning,
            text,
            toolText,
            values.columns,
        ],
    );
    const last = useLastFigures({
        current: finished,
        key: [userId, 'overview', text.format.locale].join(':'),
        schema: lastOverviewSchema,
    });
    const lastFigures = last?.figures ?? null;
    const model = useStructuralSharing(
        useMemo(
            () => withLastOverview(calculated, lastFigures),
            [calculated, lastFigures],
        ),
    );
    const shownValues = useMemo(
        () => ({
            ...values,
            columns: withLastColumns(values.columns, lastFigures),
        }),
        [lastFigures, values],
    );
    const hasFailed = engine.failure !== null;
    const run = useMemo(
        () => ({ hasFailed, isRunning, last }),
        [hasFailed, isRunning, last],
    );
    const accountsTable = useMemo(
        () => <AccountsSection values={shownValues} />,
        [shownValues],
    );
    return (
        <div className="flex flex-col gap-6">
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
                <FiguresRunProvider state={run}>
                    <OverviewSections
                        accountsTable={accountsTable}
                        model={model}
                    />
                </FiguresRunProvider>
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
        <PendingUrlPageTabs
            defaultValue={OVERVIEW_DEFAULT_TAB}
            searchParameter={OVERVIEW_TAB_PARAMETER}
            tabs={pendingTabs(t)}
        />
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

function isSectionShown(
    section: OverviewSectionId,
    cards: OverviewLedgerCards,
    { setup }: OverviewModel,
): boolean {
    if (section === OverviewSectionId.DataNotes) {
        return noticesOf(cards.notices, REPAIR_NOTICES).length > 0;
    }
    if (section === OverviewSectionId.LiveProximity) {
        return hasLiveProximity(cards.liveProximity);
    }
    if (section === OverviewSectionId.TiltVariance) {
        return violatedRowsOf(cards.tiltVariance).length > 0;
    }
    return (
        section !== OverviewSectionId.Setup ||
        setup.kind !== OverviewSectionStatus.Ready ||
        !setup.model.isComplete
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

const OverviewSections = memo(function OverviewSections({
    accountsTable,
    model,
}: {
    readonly accountsTable: ReactNode;
    readonly model: OverviewModel;
}) {
    const { t } = useText('propOverview');
    const tabs: readonly PageTab<OverviewTab>[] = OVERVIEW_TABS.map((tab) => ({
        content: (
            <div className="flex flex-col gap-6">
                <OverviewTabSections
                    accountsTable={accountsTable}
                    model={model}
                    tab={tab}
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

function noticesOf(
    notices: readonly OverviewNotice[],
    kinds: ReadonlySet<OverviewNoticeKind>,
): readonly string[] {
    return notices
        .filter(({ kind }) => kinds.has(kind))
        .map(({ message }) => message);
}

function OverviewTabSections({
    accountsTable,
    model,
    tab,
}: {
    readonly accountsTable: ReactNode;
    readonly model: OverviewModel;
    readonly tab: OverviewTab;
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
                    {pendingTabSections(tab).map((section) =>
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
                        .filter((section) =>
                            isSectionShown(section, ledger, model),
                        )
                        .map((section) => (
                            <ReadySection
                                accountsTable={accountsTable}
                                cards={ledger}
                                key={section}
                                model={model}
                                section={section}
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
            model={model}
            section={section}
        />
    ));
}

function pendingTabs(t: OverviewText['t']): readonly PageTab<OverviewTab>[] {
    return OVERVIEW_TABS.map((tab) => ({
        content: (
            <PendingPage>
                <div className="flex flex-col gap-6">
                    <PendingSections sections={pendingTabSections(tab)} />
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
    model,
    section,
}: {
    readonly accountsTable: ReactNode;
    readonly cards: OverviewLedgerCards;
    readonly model: OverviewModel;
    readonly section: OverviewSectionId;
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
        case OverviewSectionId.Costs: {
            return (
                <CostCard model={cards.cost} replacement={cards.replacement} />
            );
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
                    <InfoLines
                        lines={noticesOf(cards.notices, REPAIR_NOTICES)}
                    />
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
            return (
                <FirmReturnsCard
                    cost={cards.cost}
                    model={cards.firmReturns}
                    notices={noticesOf(cards.notices, FIRM_NOTICES)}
                />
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
                <OverviewPanel hasCalculatedFigures section={section}>
                    <KpiRow
                        kpis={cards.kpis}
                        slotNotices={noticesOf(cards.notices, SLOT_NOTICES)}
                    />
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
            return (
                <TimelineCard
                    model={cards.timeline}
                    notices={noticesOf(cards.notices, TIMELINE_NOTICES)}
                />
            );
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
