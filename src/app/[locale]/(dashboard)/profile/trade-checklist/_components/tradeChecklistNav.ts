import { type RouteSubnavItem } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { routes } from '~/lib/site/routes';

export const TRADE_CHECKLIST_NAV: readonly RouteSubnavItem[] = [
    { href: routes.tradeChecklist.index, labelKey: 'tradeChecklist.checklist' },
    { href: routes.tradeChecklist.journal, labelKey: 'tradeChecklist.journal' },
    {
        href: routes.tradeChecklist.analytics,
        labelKey: 'tradeChecklist.analytics',
        prefetch: false,
    },
    {
        href: routes.tradeChecklist.calendar,
        labelKey: 'tradeChecklist.calendar',
        prefetch: false,
    },
    { href: routes.tradeChecklist.prep, labelKey: 'tradeChecklist.preMarket' },
];
