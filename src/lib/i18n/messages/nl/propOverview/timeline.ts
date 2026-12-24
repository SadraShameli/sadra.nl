import { type propOverviewTimelineMessages } from '~/lib/i18n/messages/en/propOverview/timeline';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewTimelineMessages: Translated<
    typeof propOverviewTimelineMessages
> = {
    cash: 'Cash',
    date: 'Datum',
    emptyTitle: 'Nog geen kosten, payout of gebeurtenis vastgelegd',
    entry: 'Regel',
    info: 'Cash die je hebt ontvangen staat als positief en cash die je hebt uitgegeven als negatief. Een payout die niet is uitbetaald heeft geen cash verplaatst.',
    payoutGrossCounted: '{status} (geen nettobedrag, bruto geteld)',
    payoutNoCash: '{status} ({amount} bruto, geen cash ontvangen)',
};
