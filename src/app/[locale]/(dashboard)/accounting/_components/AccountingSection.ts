import { type RouteSubnavItem } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import {
    type NavigationKey,
    subnavGroup,
    type SubnavPage,
} from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { type PageHeaderBackLink } from '~/components/PageHeader';
import { routes } from '~/lib/site/routes';

export enum AccountingSection {
    Connections = 'connections',
    Dashboard = 'dashboard',
    Ledgers = 'ledgers',
    Mutations = 'mutations',
    Rules = 'rules',
    RunDetail = 'run-detail',
    Runs = 'runs',
    Transactions = 'transactions',
    Visualizations = 'visualizations',
}

export const ACCOUNTING_TITLE_KEY = 'accounting.title' satisfies NavigationKey;

export interface AccountingSectionPage {
    readonly backLink?: AccountingBackLink;
    readonly titleKey: NavigationKey;
}

interface AccountingBackLink extends Omit<PageHeaderBackLink, 'label'> {
    readonly labelKey: NavigationKey;
}

const RUNS_PAGE: AccountingSectionPage = {
    titleKey: 'accounting.runs',
};

const PAGES: Readonly<Record<AccountingSection, AccountingSectionPage>> = {
    [AccountingSection.Connections]: {
        titleKey: 'accounting.connections',
    },
    [AccountingSection.Dashboard]: {
        titleKey: 'accounting.import',
    },
    [AccountingSection.Ledgers]: {
        titleKey: 'accounting.ledgers',
    },
    [AccountingSection.Mutations]: {
        titleKey: 'accounting.mutations',
    },
    [AccountingSection.Rules]: {
        titleKey: 'accounting.bookingRules',
    },
    [AccountingSection.RunDetail]: {
        backLink: {
            href: routes.accounting.runs,
            labelKey: RUNS_PAGE.titleKey,
        },
        titleKey: 'accounting.runDetail',
    },
    [AccountingSection.Runs]: RUNS_PAGE,
    [AccountingSection.Transactions]: {
        titleKey: 'accounting.transactions',
    },
    [AccountingSection.Visualizations]: {
        titleKey: 'accounting.visualizations',
    },
};

export function accountingSectionPage(
    section: AccountingSection,
): AccountingSectionPage {
    return PAGES[section];
}

function sectionNavPage(section: AccountingSection, href: string): SubnavPage {
    return { href, labelKey: accountingSectionPage(section).titleKey };
}

export const ACCOUNTING_NAV: readonly RouteSubnavItem[] = [
    sectionNavPage(AccountingSection.Dashboard, routes.accounting.index),
    {
        ...sectionNavPage(
            AccountingSection.Visualizations,
            routes.accounting.visualizations,
        ),
        prefetch: false,
    },
    sectionNavPage(AccountingSection.Runs, routes.accounting.runs),
    subnavGroup('accounting.data', [
        sectionNavPage(
            AccountingSection.Transactions,
            routes.accounting.transactions,
        ),
        sectionNavPage(
            AccountingSection.Mutations,
            routes.accounting.mutations,
        ),
        sectionNavPage(AccountingSection.Ledgers, routes.accounting.ledgers),
    ]),
    subnavGroup('accounting.setup', [
        sectionNavPage(AccountingSection.Rules, routes.accounting.rules),
        sectionNavPage(
            AccountingSection.Connections,
            routes.accounting.connections,
        ),
    ]),
];
