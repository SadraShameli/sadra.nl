import { type propOverviewStatementMessages } from '~/lib/i18n/messages/en/propOverview/statement';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewStatementMessages: Translated<
    typeof propOverviewStatementMessages
> = {
    caveat: 'Een maand bevat accounts die je op verschillende momenten kocht.',
    chart: {
        emptyTitle: 'Nog geen maanden',
        section: 'Payouts per maand',
        target: 'Doel',
    },
    cohort: '{multiple}{range, select, shown { (tussen {lower} en {upper})} other {}}{n, select, 1 {} other {, uit {n}}}',
    cohorts: {
        emptyTitle: 'Nog geen accounts gekocht',
        inProgress: 'Nog actief',
        month: 'Gekocht in',
        realizedMultiple: 'Rendement van beëindigde accounts',
        tab: 'Per maand van aankoop',
        toDate: 'Rendement tot nu toe',
    },
    cumulativeNet: 'Netto tot nu toe',
    emptyTitle: 'Nog geen kosten of payouts',
    grossOnly:
        '{paid} ({count, plural, one {{count, number} payout} other {{count, number} payouts}} bruto geteld)',
    growth: 'Verandering',
    growthPartial: 'Deze maand is nog niet voorbij.',
    meetsTarget: 'Doel gehaald',
    met: 'Ja',
    monthTab: 'Geld per maand',
    notMet: 'Nee',
    notMetYet: 'Nog niet',
    partial: '(nog bezig)',
    payoutCount: 'Aantal payouts',
    payoutsReceived: 'Ontvangen payouts',
    trailingMultiple: 'Rendement, laatste 3 maanden',
    view: 'Tabel',
};
