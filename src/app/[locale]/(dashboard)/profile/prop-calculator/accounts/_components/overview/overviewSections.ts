import { type AppRoute } from '~/lib/i18n/AppRoute';
import { routes } from '~/lib/site/routes';

export enum OverviewSectionId {
    Accounts = 'accounts',
    Alerts = 'alerts',
    AttemptEconomics = 'attempt-economics',
    AttemptThroughput = 'attempt-throughput',
    Bankroll = 'bankroll',
    Costs = 'costs',
    CushionBoard = 'cushion-board',
    DataNotes = 'notes',
    Diversification = 'diversification',
    EvSources = 'ev-sources',
    ExpectedNet = 'expected-net',
    Exposure = 'exposure',
    FirmReturns = 'firm-returns',
    FreshStartProjection = 'fresh-start-projection',
    FundedPayouts = 'funded-payouts',
    Funnel = 'funnel',
    Kpis = 'kpis',
    LiveProximity = 'live-proximity',
    NextPayout = 'next-payout',
    Outcomes = 'outcomes',
    PayoutSizes = 'payout-sizes',
    PayoutTiming = 'payout-timing',
    PooledCaps = 'pooled-caps',
    ProfitConcentration = 'profit-concentration',
    ReadinessBoard = 'readiness-board',
    Repeatability = 'repeatability',
    Setup = 'setup',
    Statement = 'statement',
    TiltVariance = 'tilt-variance',
    Timeline = 'timeline',
    Violations = 'violations',
}

export enum OverviewTab {
    Costs = 'costs',
    Money = 'money',
    Payouts = 'payouts',
    Timeline = 'timeline',
    Today = 'today',
}

export const OVERVIEW_TABS: readonly OverviewTab[] = [
    OverviewTab.Today,
    OverviewTab.Money,
    OverviewTab.Payouts,
    OverviewTab.Costs,
    OverviewTab.Timeline,
];

export const OVERVIEW_DEFAULT_TAB = OverviewTab.Today;

export const OVERVIEW_TAB_PARAMETER = 'tab';

const OVERVIEW_SECTION_TAB: Readonly<Record<OverviewSectionId, OverviewTab>> = {
    [OverviewSectionId.Accounts]: OverviewTab.Today,
    [OverviewSectionId.Alerts]: OverviewTab.Today,
    [OverviewSectionId.AttemptEconomics]: OverviewTab.Costs,
    [OverviewSectionId.AttemptThroughput]: OverviewTab.Costs,
    [OverviewSectionId.Bankroll]: OverviewTab.Money,
    [OverviewSectionId.Costs]: OverviewTab.Costs,
    [OverviewSectionId.CushionBoard]: OverviewTab.Today,
    [OverviewSectionId.DataNotes]: OverviewTab.Today,
    [OverviewSectionId.Diversification]: OverviewTab.Money,
    [OverviewSectionId.EvSources]: OverviewTab.Money,
    [OverviewSectionId.ExpectedNet]: OverviewTab.Money,
    [OverviewSectionId.Exposure]: OverviewTab.Money,
    [OverviewSectionId.FirmReturns]: OverviewTab.Money,
    [OverviewSectionId.FreshStartProjection]: OverviewTab.Money,
    [OverviewSectionId.FundedPayouts]: OverviewTab.Payouts,
    [OverviewSectionId.Funnel]: OverviewTab.Costs,
    [OverviewSectionId.Kpis]: OverviewTab.Today,
    [OverviewSectionId.LiveProximity]: OverviewTab.Money,
    [OverviewSectionId.NextPayout]: OverviewTab.Payouts,
    [OverviewSectionId.Outcomes]: OverviewTab.Timeline,
    [OverviewSectionId.PayoutSizes]: OverviewTab.Payouts,
    [OverviewSectionId.PayoutTiming]: OverviewTab.Payouts,
    [OverviewSectionId.PooledCaps]: OverviewTab.Payouts,
    [OverviewSectionId.ProfitConcentration]: OverviewTab.Money,
    [OverviewSectionId.ReadinessBoard]: OverviewTab.Today,
    [OverviewSectionId.Repeatability]: OverviewTab.Costs,
    [OverviewSectionId.Setup]: OverviewTab.Today,
    [OverviewSectionId.Statement]: OverviewTab.Costs,
    [OverviewSectionId.TiltVariance]: OverviewTab.Money,
    [OverviewSectionId.Timeline]: OverviewTab.Timeline,
    [OverviewSectionId.Violations]: OverviewTab.Today,
};

export const OVERVIEW_READY_LAYOUT: readonly OverviewSectionId[] = [
    OverviewSectionId.Alerts,
    OverviewSectionId.Accounts,
    OverviewSectionId.Kpis,
    OverviewSectionId.CushionBoard,
    OverviewSectionId.ReadinessBoard,
    OverviewSectionId.Violations,
    OverviewSectionId.DataNotes,
    OverviewSectionId.Setup,
    OverviewSectionId.Bankroll,
    OverviewSectionId.FirmReturns,
    OverviewSectionId.ProfitConcentration,
    OverviewSectionId.Diversification,
    OverviewSectionId.Exposure,
    OverviewSectionId.ExpectedNet,
    OverviewSectionId.EvSources,
    OverviewSectionId.FreshStartProjection,
    OverviewSectionId.TiltVariance,
    OverviewSectionId.LiveProximity,
    OverviewSectionId.NextPayout,
    OverviewSectionId.FundedPayouts,
    OverviewSectionId.PayoutSizes,
    OverviewSectionId.PayoutTiming,
    OverviewSectionId.PooledCaps,
    OverviewSectionId.Statement,
    OverviewSectionId.Costs,
    OverviewSectionId.AttemptEconomics,
    OverviewSectionId.Funnel,
    OverviewSectionId.AttemptThroughput,
    OverviewSectionId.Repeatability,
    OverviewSectionId.Outcomes,
    OverviewSectionId.Timeline,
];

const SECTIONS_SHOWN_WHEN_FILLED: ReadonlySet<OverviewSectionId> = new Set([
    OverviewSectionId.DataNotes,
    OverviewSectionId.LiveProximity,
    OverviewSectionId.TiltVariance,
]);

export function overviewSectionAnchor(section: OverviewSectionId): string {
    return `prop-overview-${section}`;
}

export function overviewSectionHeadingId(section: OverviewSectionId): string {
    return `${overviewSectionAnchor(section)}-heading`;
}

export function overviewSectionHref(section: OverviewSectionId): AppRoute {
    const anchor = `#${overviewSectionAnchor(section)}` as const;
    const tab = OVERVIEW_SECTION_TAB[section];
    if (tab === OVERVIEW_DEFAULT_TAB) {
        return `${routes.propCalculator.accounts.index}${anchor}`;
    }
    const query = new URLSearchParams([[OVERVIEW_TAB_PARAMETER, tab]]);
    return `${routes.propCalculator.accounts.index}?${query.toString()}${anchor}`;
}

export function overviewTabSections(
    tab: OverviewTab,
): readonly OverviewSectionId[] {
    return OVERVIEW_READY_LAYOUT.filter(
        (section) => OVERVIEW_SECTION_TAB[section] === tab,
    );
}

export function pendingTabSections(
    tab: OverviewTab,
): readonly OverviewSectionId[] {
    return overviewTabSections(tab).filter(
        (section) => !SECTIONS_SHOWN_WHEN_FILLED.has(section),
    );
}
