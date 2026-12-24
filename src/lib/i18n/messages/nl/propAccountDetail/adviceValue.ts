import { type accountDetailAdviceValueMessages } from '~/lib/i18n/messages/en/propAccountDetail/adviceValue';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailAdviceValueMessages: Translated<
    typeof accountDetailAdviceValueMessages
> = {
    boundary: 'Aanname: {assumption}.',
    boundaryContinues:
        'De gedocumenteerde regel handelt door na een verlies, en de overige rungs van vandaag zitten niet in de waarde na verlies. Elke latere rung is berekend alsof hij wordt bereikt nadat de eerdere rungs verloren.',
    candidateBasis:
        'inclusief het credit aan het eind van de horizon, na aftrek van de verwachte kosten voor de duur',
    contracts:
        '{count, plural, one {{count, number} contract} other {{count, number} contracten}}',
    creditOrder:
        'De volgorde hangt af van het credit aan het eind van de horizon: zonder het credit zou {risk} bovenaan staan.',
    evalCandidatesNote:
        'Eval-sizing is het maximaal toegestane risico onder een daily profit cap, voor snelheid tot funded. Deze tabel waardeert één trade bij kleinere groottes; het is geen kleinere evalgrootte om te nemen.',
    limits: {
        applied: 'Toegepaste persoonlijke limieten: {limits}.',
        dailyLossLimit: 'daily loss limit {amount}',
        dailyProfitCap: 'daily profit cap {amount}',
        fundedDay: 'De funded dag volgt de gedocumenteerde regel.',
        riskPerTrade: 'maximaal risico per trade {amount}',
        tradesPerDay: 'maximaal {count} trades per dag',
    },
    liveTransferUnknownPlan:
        'Live-overgang: in je regelboek is een overgangskans ingevuld, maar het plan van deze runs kon niet worden herkend, dus deze notitie kan niet zeggen of die is meegerekend.',
    noLiveValue:
        'Waardeweergaven zijn niet gemodelleerd voor een live account.',
    requestNowTransfer:
        'Het cijfer voor nu aanvragen rekent de overgangskans van de aangevraagde payout zelf mee tegen deze kans.',
    runBasis:
        'Waarderuns: {trials} simulaties, seed {seed}, funded horizon van {horizon} dagen, evallimiet van {evalDays} dagen; wachttijd bij opnieuw kopen {lag, select, measured {gemeten op {days} dagen} other {aangenomen op nul (optimistisch)}}; commissie {commission} per round trip.',
    sentLiveContinuing: 'Doorgaan: {share}',
    sentLiveRequestNow: 'Nu aanvragen: {share}',
    valueBasis:
        'Verwachte cash uit het account zoals het er nu voor staat, zonder credit: het credit aan het eind van de horizon is weggelaten.',
};
