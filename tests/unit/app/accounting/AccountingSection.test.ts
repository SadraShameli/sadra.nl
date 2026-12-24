import { describe, expect, it } from 'vitest';

import { activeSubnavGroup } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import {
    ACCOUNTING_NAV,
    AccountingSection,
    accountingSectionPage,
} from '~/app/[locale]/(app)/accounting/_components/AccountingSection';
import { compareText } from '~/lib/prop-accounts';
import { routes } from '~/lib/site/routes';

import { navigationLabel } from '../navigationLabel';
import { currentSubnavLabels, subnavPages } from '../subnavPages';

const { accounting } = routes;

const STATIC_ACCOUNTING_ROUTES: readonly string[] = Object.values(
    accounting,
).filter((value) => typeof value === 'string');

function currentLabels(pathname: string): string[] {
    return currentSubnavLabels(pathname, ACCOUNTING_NAV);
}

describe('accounting page headers', () => {
    it('links the run detail page back to the runs page, under the runs page name', () => {
        expect(
            accountingSectionPage(AccountingSection.RunDetail).backLink,
        ).toEqual({ href: accounting.runs, labelKey: 'accounting.runs' });
        expect(
            accountingSectionPage(AccountingSection.RunDetail).backLink
                ?.labelKey,
        ).toBe(accountingSectionPage(AccountingSection.Runs).titleKey);
    });

    it('gives every other section no back link, so it keeps the importer eyebrow', () => {
        const others = Object.values(AccountingSection).filter(
            (section) => section !== AccountingSection.RunDetail,
        );

        for (const section of others) {
            expect(accountingSectionPage(section).backLink, section).toBe(
                undefined,
            );
        }
    });

    it('names each page with one short title', () => {
        expect(
            [
                AccountingSection.Dashboard,
                AccountingSection.Visualizations,
                AccountingSection.Runs,
                AccountingSection.Transactions,
                AccountingSection.Mutations,
                AccountingSection.Ledgers,
                AccountingSection.Rules,
                AccountingSection.Connections,
            ].map((section) =>
                navigationLabel(accountingSectionPage(section).titleKey),
            ),
        ).toEqual([
            'Import',
            'Visualizations',
            'Runs',
            'Transactions',
            'Mutations',
            'Ledgers',
            'Booking rules',
            'Connections',
        ]);
    });
});

describe('ACCOUNTING_NAV', () => {
    it('lists the short section nav in order', () => {
        expect(
            ACCOUNTING_NAV.map((item) => navigationLabel(item.labelKey)),
        ).toEqual(['Import', 'Visualizations', 'Runs', 'Data', 'Setup']);
        expect(ACCOUNTING_NAV.map((item) => item.href)).toEqual([
            accounting.index,
            accounting.visualizations,
            accounting.runs,
            accounting.transactions,
            accounting.rules,
        ]);
    });

    it('groups the data pages and the setup pages', () => {
        expect(
            ACCOUNTING_NAV.filter((item) => item.pages !== undefined).map(
                (item) => [
                    navigationLabel(item.labelKey),
                    item.pages?.map((page) => [
                        navigationLabel(page.labelKey),
                        page.href,
                    ]),
                ],
            ),
        ).toEqual([
            [
                'Data',
                [
                    ['Transactions', accounting.transactions],
                    ['Mutations', accounting.mutations],
                    ['Ledgers', accounting.ledgers],
                ],
            ],
            [
                'Setup',
                [
                    ['Booking rules', accounting.rules],
                    ['Connections', accounting.connections],
                ],
            ],
        ]);
    });

    it('labels every page with the title its header shows', () => {
        const titleByHref = new Map<string, string>([
            [
                accounting.connections,
                navigationLabel(
                    accountingSectionPage(AccountingSection.Connections)
                        .titleKey,
                ),
            ],
            [
                accounting.index,
                navigationLabel(
                    accountingSectionPage(AccountingSection.Dashboard).titleKey,
                ),
            ],
            [
                accounting.ledgers,
                navigationLabel(
                    accountingSectionPage(AccountingSection.Ledgers).titleKey,
                ),
            ],
            [
                accounting.mutations,
                navigationLabel(
                    accountingSectionPage(AccountingSection.Mutations).titleKey,
                ),
            ],
            [
                accounting.rules,
                navigationLabel(
                    accountingSectionPage(AccountingSection.Rules).titleKey,
                ),
            ],
            [
                accounting.runs,
                navigationLabel(
                    accountingSectionPage(AccountingSection.Runs).titleKey,
                ),
            ],
            [
                accounting.transactions,
                navigationLabel(
                    accountingSectionPage(AccountingSection.Transactions)
                        .titleKey,
                ),
            ],
            [
                accounting.visualizations,
                navigationLabel(
                    accountingSectionPage(AccountingSection.Visualizations)
                        .titleKey,
                ),
            ],
        ]);
        for (const page of subnavPages(ACCOUNTING_NAV)) {
            expect(navigationLabel(page.labelKey), page.href).toBe(
                titleByHref.get(page.href),
            );
        }
    });

    it('reaches every static accounting page exactly once', () => {
        const hrefs = subnavPages(ACCOUNTING_NAV).map((page) => page.href);
        expect(new Set(hrefs).size).toBe(hrefs.length);
        expect(hrefs.toSorted(compareText)).toEqual(
            [...STATIC_ACCOUNTING_ROUTES].toSorted(compareText),
        );
    });

    it('marks exactly one item current on every static accounting page', () => {
        for (const pathname of STATIC_ACCOUNTING_ROUTES) {
            expect(currentLabels(pathname), pathname).toHaveLength(1);
        }
        expect(currentLabels(accounting.mutations)).toEqual(['Data']);
        expect(currentLabels(accounting.connections)).toEqual(['Setup']);
        expect(currentLabels(accounting.index)).toEqual(['Import']);
    });

    it('shows group tabs only on a grouped page', () => {
        expect(
            activeSubnavGroup(accounting.ledgers, ACCOUNTING_NAV)?.labelKey,
        ).toBe('accounting.data');
        expect(
            activeSubnavGroup(accounting.rules, ACCOUNTING_NAV)?.labelKey,
        ).toBe('accounting.setup');
        expect(activeSubnavGroup(accounting.runs, ACCOUNTING_NAV)).toBe(
            undefined,
        );
        expect(
            activeSubnavGroup(accounting.run('run-1'), ACCOUNTING_NAV),
        ).toBeUndefined();
    });
});
