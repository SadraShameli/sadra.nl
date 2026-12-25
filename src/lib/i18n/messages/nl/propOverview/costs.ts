import { type propOverviewCostsMessages } from '~/lib/i18n/messages/en/propOverview/costs';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewCostsMessages: Translated<
    typeof propOverviewCostsMessages
> = {
    attempts: 'Pogingen gehaald of verloren',
    byAccountSize: 'Pogingen en kosten per poging per accountgrootte',
    costPerFunded: 'Kosten per funded account',
    decidedSpend: 'Uitgegeven aan pogingen gehaald of verloren',
    discount: 'Korting',
    excludedFeeRows:
        '{count, plural, one {{count, number} kostenpost} other {{count, number} kostenposten}} van accounts zonder plan {count, plural, one {staat} other {staan}} niet in deze tabel.',
    impliedLeftOut:
        'De berekende pogingen van {firm} laten {plans, plural, =0 {} one {{plans, number} plan zonder catalogusprijs} other {{plans, number} plannen zonder catalogusprijs}}{accounts, plural, =0 {} other {{plans, plural, =0 {} other { en }}}}{accounts, plural, =0 {} one {{accounts, number} account zonder plan} other {{accounts, number} accounts zonder plan}} weg.',
    info: 'Wat je uitgaf tot een account funded was, naast wat de simulatie verwacht. Lager is beter.',
    ledgerOnlySpend:
        '{amount} voor {count, plural, one {{count, number} account} other {{count, number} accounts}} zonder plan staat alleen in de tabel per firm.',
    modeledCost: {
        failed: 'De verwachte kosten zijn niet beschikbaar: {error}',
        none: 'Niet mogelijk: geen enkele gesimuleerde poging slaagt',
        pending: 'De verwachte kosten worden berekend.',
        ready: 'De verwachte kosten komen uit {trials} met je regelboek.',
    },
    modeledCostHeader: 'Verwacht',
    netSpendByKind: 'Uitgaven per soort',
    noDiscount: 'Geen korting gevonden.',
    noFee: 'Nog geen kosten',
    openEvalAttempts: 'Evals die nog lopen',
    pendingSpend: 'Uitgegeven aan evals die nog lopen',
    realizedCostHeader: 'Eigen kosten',
    realizedMinusModeled: 'Verschil',
    retries: 'Resets en nieuwe aankopen',
    unresolvedSpend:
        '{amount} voor {count, plural, one {{count, number} account} other {{count, number} accounts}} met een oud plan staat bij geen enkel plan.',
};
