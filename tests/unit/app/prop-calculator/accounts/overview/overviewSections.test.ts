import { describe, expect, it } from 'vitest';

import {
    OVERVIEW_DEFAULT_TAB,
    OVERVIEW_READY_LAYOUT,
    OVERVIEW_TABS,
    overviewSectionAnchor,
    overviewSectionHref,
    OverviewSectionId,
    OverviewTab,
    overviewTabSections,
    pendingTabSections,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewSections';
import { routes } from '~/lib/site/routes';

import { OVERVIEW_TEXT } from '../../../../../stubs/overviewText';

function sorted(values: readonly string[]): string[] {
    return values.toSorted((left, right) => left.localeCompare(right));
}

describe('the overview sections', () => {
    it('lays out every section exactly once', () => {
        expect(new Set(OVERVIEW_READY_LAYOUT).size).toBe(
            OVERVIEW_READY_LAYOUT.length,
        );
        expect(sorted(OVERVIEW_READY_LAYOUT)).toEqual(
            sorted(Object.values(OverviewSectionId)),
        );
    });

    it('puts every section of the layout in exactly one tab', () => {
        for (const section of OVERVIEW_READY_LAYOUT) {
            expect(
                OVERVIEW_TABS.filter((tab) =>
                    overviewTabSections(tab).includes(section),
                ),
            ).toHaveLength(1);
        }
        expect(
            OVERVIEW_TABS.flatMap((tab) => overviewTabSections(tab)),
        ).toHaveLength(OVERVIEW_READY_LAYOUT.length);
    });

    it('lists every tab once, today first and as the default, each with a label and at least one section', () => {
        expect(OVERVIEW_TABS).toEqual([
            OverviewTab.Today,
            OverviewTab.Money,
            OverviewTab.Payouts,
            OverviewTab.Costs,
            OverviewTab.Timeline,
        ]);
        expect(sorted(OVERVIEW_TABS)).toEqual(
            sorted(Object.values(OverviewTab)),
        );
        expect(OVERVIEW_DEFAULT_TAB).toBe(OverviewTab.Today);
        expect(
            OVERVIEW_TABS.map((tab) => OVERVIEW_TEXT.t(`tab.${tab}`)),
        ).toEqual(['Today', 'Money', 'Payouts', 'Costs', 'Timeline']);
        for (const tab of OVERVIEW_TABS) {
            expect(overviewTabSections(tab).length).toBeGreaterThan(0);
        }
    });

    it('splits the sections into the tabs in the order the page shows them', () => {
        expect(overviewTabSections(OverviewTab.Today)).toEqual([
            OverviewSectionId.Alerts,
            OverviewSectionId.Accounts,
            OverviewSectionId.Kpis,
            OverviewSectionId.CushionBoard,
            OverviewSectionId.ReadinessBoard,
            OverviewSectionId.Violations,
            OverviewSectionId.DataNotes,
            OverviewSectionId.Setup,
        ]);
        expect(overviewTabSections(OverviewTab.Money)).toEqual([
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
        ]);
        expect(overviewTabSections(OverviewTab.Payouts)).toEqual([
            OverviewSectionId.NextPayout,
            OverviewSectionId.FundedPayouts,
            OverviewSectionId.PayoutSizes,
            OverviewSectionId.PayoutTiming,
            OverviewSectionId.PooledCaps,
        ]);
        expect(overviewTabSections(OverviewTab.Costs)).toEqual([
            OverviewSectionId.Statement,
            OverviewSectionId.Costs,
            OverviewSectionId.AttemptEconomics,
            OverviewSectionId.Funnel,
            OverviewSectionId.AttemptThroughput,
            OverviewSectionId.Repeatability,
        ]);
        expect(overviewTabSections(OverviewTab.Timeline)).toEqual([
            OverviewSectionId.Outcomes,
            OverviewSectionId.Timeline,
        ]);
    });

    it('ends today with the first steps, so that nothing moves when they are done and leave', () => {
        expect(overviewTabSections(OverviewTab.Today).at(-1)).toBe(
            OverviewSectionId.Setup,
        );
    });

    it('holds no place while loading for a section that is only there when it has something to say', () => {
        const pending = OVERVIEW_TABS.flatMap((tab) => pendingTabSections(tab));
        expect(pending).not.toContain(OverviewSectionId.DataNotes);
        expect(pending).not.toContain(OverviewSectionId.LiveProximity);
        expect(pending).not.toContain(OverviewSectionId.TiltVariance);
        expect(pending).toContain(OverviewSectionId.Setup);
    });

    it('links a section on another tab through the tab parameter and its anchor', () => {
        expect(overviewSectionHref(OverviewSectionId.ExpectedNet)).toBe(
            `${routes.propCalculator.accounts.index}?tab=money#prop-overview-expected-net`,
        );
        expect(overviewSectionHref(OverviewSectionId.Outcomes)).toBe(
            `${routes.propCalculator.accounts.index}?tab=timeline#prop-overview-outcomes`,
        );
    });

    it('links a section on the default tab by its anchor alone', () => {
        expect(overviewSectionHref(OverviewSectionId.Alerts)).toBe(
            `${routes.propCalculator.accounts.index}#prop-overview-alerts`,
        );
    });

    it('links every section to its own tab and anchor', () => {
        for (const tab of OVERVIEW_TABS) {
            for (const section of overviewTabSections(tab)) {
                const href = new URL(
                    overviewSectionHref(section),
                    'http://localhost',
                );
                expect(href.pathname).toBe(
                    routes.propCalculator.accounts.index,
                );
                expect(href.hash).toBe(`#${overviewSectionAnchor(section)}`);
                expect(href.searchParams.get('tab')).toBe(
                    tab === OverviewTab.Today ? null : tab,
                );
            }
        }
    });
});
