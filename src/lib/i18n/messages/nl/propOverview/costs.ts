import { type propOverviewCostsMessages } from '~/lib/i18n/messages/en/propOverview/costs';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewCostsMessages: Translated<
    typeof propOverviewCostsMessages
> = {
    byAccountSize: 'Pogingen en kosten per poging per accountgrootte',
    byFirm: 'Pogingen en kosten per poging per firm',
    costPerFunded: 'Kosten per funded account',
    decidedSpend: 'Uitgegeven aan afgelopen pogingen',
    discount: 'Korting',
    discounts: 'Kortingen per firm',
    excludedFeeRows:
        '{count, plural, one {{count, number} kostenpost} other {{count, number} kostenposten}} van accounts zonder plan {count, plural, one {staat} other {staan}} niet in deze tabel.',
    feeKind: 'Soort',
    feesChecked: 'Vergeleken kosten',
    impliedLeftOut:
        'De berekende pogingen van {firm} laten {plans, plural, =0 {} one {{plans, number} plan zonder catalogusprijs} other {{plans, number} plannen zonder catalogusprijs}}{accounts, plural, =0 {} other {{plans, plural, =0 {} other { en }}}}{accounts, plural, =0 {} one {{accounts, number} account zonder plan} other {{accounts, number} accounts zonder plan}} weg.',
    ledgerOnlySpend:
        '{amount} voor {count, plural, one {{count, number} account} other {{count, number} accounts}} zonder plan staat alleen in de tabel per firm.',
    modeledCost: {
        failed: 'De verwachte kosten zijn niet beschikbaar: {error}',
        none: 'Niet mogelijk: geen enkele gesimuleerde poging slaagt',
        pending: 'De verwachte kosten worden berekend.',
        ready: 'De verwachte kosten komen uit {trials} met je regelboek.',
    },
    modeledCostHeader: 'Verwacht per funded account',
    netSpend: 'Uitgaven',
    netSpendByFirm: 'Uitgaven per firm',
    netSpendByKind: 'Uitgaven per soort',
    noFee: 'Nog geen kosten',
    openEvalAttempts: 'Evals die nog lopen',
    pendingAttribution: {
        'paid-on-or-after-open-attempt-start':
            'Kosten van een eval die nog loopt, tellen mee zodra die is afgelopen.',
    },
    pendingSpend: 'Uitgegeven aan evals die nog lopen',
    realizedCostHeader: 'Eigen kosten per funded account',
    realizedMinusModeled: 'Verschil',
    retries: 'Resets en nieuwe aankopen',
    unresolvedSpend:
        '{amount} voor {count, plural, one {{count, number} account} other {{count, number} accounts}} met een oud plan staat bij geen enkel plan.',
};
