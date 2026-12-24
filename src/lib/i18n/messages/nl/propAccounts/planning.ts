import { type nextSlotMessages } from '~/lib/i18n/messages/en/propAccounts/planning';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchNextSlotMessages: Translated<typeof nextSlotMessages> = {
    capScopeUnverified:
        'het bereik van de accountlimiet van {firm} is niet geverifieerd, dus de vrije plekken zijn niet betrouwbaar',
    cooldown:
        '{firm} zit in de geverifieerde cooldown na een verloren live account, dus nieuwe aankopen zijn geblokkeerd',
    disclosure: {
        batchLoss:
            'Het verliesrisico van de batch trekt het aantal payouts per funded account uit de gesimuleerde spreiding, maar rekent elke payout tegen de gemiddelde payoutgrootte. Het houdt dus geen rekening met de spreiding in payoutgrootte en is optimistisch.',
        ledgerOnly:
            '{count, plural, one {{count, number} kasboekaccount zit} other {{count, number} kasboekaccounts zitten}} niet in de gebruikte plekken.',
        ledgerOnlyInCapacity:
            '{count, plural, one {{count, number} kasboekaccount telt mee in je capaciteit omdat het nog beheerd moet worden} other {{count, number} kasboekaccounts tellen mee in je capaciteit omdat ze nog beheerd moeten worden}}, maar niet in de gebruikte plekken.',
        noBankroll:
            'Er zijn geen stortingen in je bankroll vastgelegd, dus betaalbaarheid en het verliesrisico van de batch worden niet toegepast.',
        optimumBust:
            'De optimale payoutgrootte maximaliseert het verwachte nettobedrag per maand en kan een grote kans geven dat je het funded account verliest. Bekijk eerst het percentage verloren funded accounts, een aandeel van alle gesimuleerde pogingen inclusief de pogingen die de evaluatie nooit halen, voordat je de aanvraaggrootte gebruikt.',
        slotsUpperBound:
            'Het aantal te vullen plekken is een bovengrens: plekken worden gevuld vanaf de top van de ranglijst en alleen funded accounts tellen mee, dus lopende evaluaties die slagen nemen ook funded plekken in. Door aankopen over firms te spreiden ben je minder kwetsbaar voor regelwijzigingen, bans en vertraagde payouts bij één firm.',
        unsized:
            'De gedocumenteerde runs gebruiken geen instrument of stop. Ze zijn dus zonder position sizing berekend (geen afronding op hele contracten en geen contractlimiet) en optimistisch.',
    },
    engineFailed: 'de berekening is mislukt: {reason}',
    enginePending: 'de berekening loopt nog',
    firmPaused: 'je hebt {firm} op {since} als Gepauzeerd gemarkeerd',
    firmRetired: 'je hebt {firm} op {since} als Gestopt gemarkeerd',
    liveExclusivity:
        'er is een live account actief bij {firm} en de geverifieerde regel van de firm blokkeert de aankoop van nieuwe evaluaties',
    liveTriggerDiscretionary:
        '{firm} mag een account naar eigen inzicht live zetten, dus payouts kunnen op elk moment stoppen en de cijfers zijn optimistisch',
    liveTriggerUnverified:
        'live-trigger niet geverifieerd: de voorwaarden waaronder {firm} een account live zet zijn niet bevestigd, dus payouts kunnen eerder stoppen dan gemodelleerd en de cijfers zijn optimistisch',
    noFreeSlot: 'geen vrije funded plek: {used} van {cap} in gebruik',
    notRankable: 'kan niet worden gerangschikt: {reason}',
    unaffordable:
        'de kosten van een poging ({cost}) liggen boven je beschikbare bankroll ({available})',
};
