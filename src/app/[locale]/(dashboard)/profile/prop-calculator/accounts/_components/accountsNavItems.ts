import { type RouteSubnavItem } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import {
    subnavGroup,
    SubnavMatch,
} from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { routes } from '~/lib/site/routes';

const { accounts } = routes.propCalculator;

export const ACCOUNTS_NAV_ITEMS: readonly RouteSubnavItem[] = [
    {
        href: accounts.index,
        labelKey: 'accounts.overview',
        match: SubnavMatch.Prefix,
    },
    { href: accounts.review, labelKey: 'accounts.weeklyReview' },
    { href: accounts.ledger, labelKey: 'accounts.ledger' },
    subnavGroup('accounts.planning', [
        { href: accounts.nextSlot, labelKey: 'accounts.nextSlot' },
        { href: accounts.rounds, labelKey: 'accounts.rounds' },
        { href: accounts.copyGroups, labelKey: 'accounts.copyGroups' },
        { href: accounts.edge, labelKey: 'accounts.edge' },
    ]),
    subnavGroup('accounts.setup', [
        { href: accounts.rulebook, labelKey: 'accounts.rulebook' },
        { href: accounts.firms, labelKey: 'accounts.firms' },
        { href: accounts.import, labelKey: 'accounts.import' },
    ]),
];
