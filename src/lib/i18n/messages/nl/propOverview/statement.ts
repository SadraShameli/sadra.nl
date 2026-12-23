import { type propOverviewStatementMessages } from '~/lib/i18n/messages/en/propOverview/statement';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewStatementMessages: Translated<
    typeof propOverviewStatementMessages
> = {
    caveat: 'kalendermaanden mengen aankoopcohorten',
    chart: {
        emptyTitle: 'Nog geen maand vastgelegd',
        section: 'Grafiek van payouts per maand',
        target: 'Doel',
    },
    cohort: '{multiple} (P10-P90 {lower} tot {upper}), n = {n}',
    cohorts: {
        emptyTitle: 'Nog geen aankoop vastgelegd',
        inProgress: 'Lopend',
        month: 'Aankoopmaand',
        realizedMultiple: 'Gerealiseerde multiple (geëindigd)',
        section: 'Aankoopcohorten',
        tab: 'Per aankoopcohort',
        toDate: 'Multiple tot nu toe',
    },
    cumulativeNet: 'Cumulatief netto',
    emptyTitle: 'Nog geen kosten, payout of gebeurtenis vastgelegd',
    grossOnly:
        '{paid} ({count, plural, one {{count, number} payout} other {{count, number} payouts}} alleen bruto)',
    growth: 'Groei',
    meetsTarget: 'Haalt doel',
    met: 'Ja',
    monthTab: 'Cash per maand',
    notMet: 'Nee',
    partial: '(gedeeltelijk)',
    payoutCount: 'Aantal payouts',
    payoutsReceived: 'Ontvangen payouts',
    trailingMultiple: 'Multiple over de laatste 3 maanden',
};
