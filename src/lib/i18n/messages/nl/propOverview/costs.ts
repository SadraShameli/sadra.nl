import { type propOverviewCostsMessages } from '~/lib/i18n/messages/en/propOverview/costs';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewCostsMessages: Translated<
    typeof propOverviewCostsMessages
> = {
    byAccountSize: 'Pogingen en kosten per poging per accountgrootte',
    byFirm: 'Pogingen en kosten per poging per firm',
    costPerFunded: 'Kosten per funded account',
    decidedSpend: 'Uitgaven aan afgeronde pogingen',
    discount: 'Korting op de lijstprijs',
    discounts: 'Behaalde kortingen per firm',
    excludedFeeRows:
        '{count, plural, one {{count, number} kostenregel} other {{count, number} kostenregels}} van kasboekaccounts en niet-gemodelleerde accounts {count, plural, one {heeft} other {hebben}} geen plan om de prijs mee te vergelijken en {count, plural, one {staat} other {staan}} niet in deze tabel.',
    feeKind: 'Soort kosten',
    feesChecked: 'Gecontroleerde kosten',
    implied: {
        both: '{attempts} (zonder {plans, plural, one {{plans, number} plan} other {{plans, number} plannen}} zonder lijstprijs en {accounts, plural, one {{accounts, number} account} other {{accounts, number} accounts}} zonder plan)',
        noListPrice:
            '{attempts} ({plans, plural, one {{plans, number} plan} other {{plans, number} plannen}} zonder lijstprijs niet meegeteld)',
        noPlan: '{attempts} ({accounts, plural, one {{accounts, number} account} other {{accounts, number} accounts}} zonder plan niet meegeteld)',
    },
    ledgerOnlySpend:
        '{amount} aan uitgaven voor {count, plural, one {{count, number} kasboekaccount} other {{count, number} kasboekaccounts}} staat in de tabel per firm, maar in geen enkele planregel.',
    modeledCost: {
        failed: 'De gemodelleerde kosten per funded account zijn niet beschikbaar: {error}',
        none: 'Geen gemodelleerde kosten (bij de engine slaagt geen enkele poging)',
        pending:
            'De gemodelleerde kosten per funded account wachten op de enginekaarten.',
        ready: 'De gemodelleerde kosten per funded account zijn de kosten van de hele vervangingsketen in de simulator volgens je gedocumenteerde beleid: verse start, {trials}, met het slagingspercentage van de engine en niet dat van jou.',
    },
    modeledCostHeader: 'Gemodelleerde kosten per funded account',
    netSpend: 'Netto-uitgaven',
    netSpendByFirm: 'Netto-uitgaven per firm',
    netSpendByKind: 'Netto-uitgaven per soort kosten',
    noFee: 'Nog geen kosten vastgelegd',
    openEvalAttempts: 'Open eval-pogingen',
    pendingAttribution: {
        'paid-on-or-after-open-attempt-start':
            'Kosten die zijn betaald op of na de start van een eval-poging die nog open is, staan nog open: ze tellen pas mee in de kosten per funded account als die poging slaagt of mislukt.',
    },
    pendingSpend: 'Uitgaven aan open pogingen',
    realizedCostHeader: 'Gerealiseerde kosten per funded account',
    realizedMinusModeled: 'Gerealiseerd min gemodelleerd',
    retries: 'Resets en opnieuw gekocht',
    unresolvedSpend:
        '{amount} aan uitgaven voor {count, plural, one {{count, number} account} other {{count, number} accounts}} met een plan dat niet meer is gemodelleerd staat in geen enkele planregel.',
};
