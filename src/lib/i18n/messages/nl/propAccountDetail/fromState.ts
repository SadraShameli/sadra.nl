import { type accountDetailFromStateMessages } from '~/lib/i18n/messages/en/propAccountDetail/fromState';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailFromStateMessages: Translated<
    typeof accountDetailFromStateMessages
> = {
    chain: {
        failed: 'Waardeketen: {reason}',
        pending:
            'Het account wordt in de waardeketen van het plan geplaatst...',
        position:
            'Zonder credit is dit account meer waard dan {above, select, none {geen van de stappen} other {{above}}} en niet meer dan {below, select, none {geen van de stappen} other {{below}}}.',
        title: 'Positie in de waardeketen van het plan',
        unavailable: 'Niet beschikbaar: {step}: {reason}',
    },
    computing: 'Cijfers vanaf deze stand berekenen',
    notModeled:
        'Het plan van dit account is niet gemodelleerd door de engine, dus er kunnen geen cijfers vanaf deze stand worden berekend.',
    pathTitle: 'Weg naar de volgende payout',
    personalRules: {
        note: 'Deze cijfers simuleren je persoonlijke payout-aanvraag, behouden cushion, maximale risico per trade, maximale aantal trades per dag, daily loss limit en daily profit cap.',
        simulated: 'Gesimuleerd met je persoonlijke regels.',
        title: 'Persoonlijke regels',
    },
    retire: {
        basis: {
            'average-reward-dp':
                'een vers account met hetzelfde plan tegen het gemiddelde rendement per plek',
            simulator:
                'een vers account met hetzelfde plan, gesimuleerd met hetzelfde beleid',
        },
        comparedWith:
            'Vergeleken met {basis}. Alleen ter informatie. Deze vergelijking verandert nooit de volgende actie voor dit account.',
        cost: 'Kosten van overstappen',
        days: '{days} dagen',
        daysLeft: 'Resterende dagen om te verdienen',
        failed: 'Vergelijking met stoppen: {reason}',
        fresh: 'Een vers account',
        freshAfterCost: 'Een vers account, na aftrek van de kosten',
        hazardLabel:
            'Aannames over de live-overgang en de payouttrigger achter de vergelijking met stoppen',
        keeping: 'Dit account houden',
        notComparable: {
            hazard: 'Niet te vergelijken bij deze overgangskans: het tempo van een vers account rekent geen overgangskans naar live mee',
            hazardAndTrigger:
                'Niet te vergelijken bij deze overgangskans en trigger: het tempo van een vers account rekent geen overgangskans naar live en geen trigger op het payouttotaal mee',
            trigger:
                'Niet te vergelijken bij deze trigger: het tempo van een vers account rekent geen trigger op het payouttotaal mee',
        },
        pending: 'Vergelijken met een vers account met hetzelfde plan...',
        perDay: '{amount} per dag',
        perDayWithError: '{amount} per dag (SE {standardError})',
        reason: {
            'no-remaining-horizon':
                'Er is geen horizon over om met dit account te verdienen.',
            'not-capacity-bound':
                'Een vers account lijkt beter, maar schaarste aan accountplekken wordt nog niet bijgehouden, dus deze vergelijking raadt overstappen niet aan.',
            'switch-behind':
                'Een vers account met hetzelfde plan doet het slechter dan dit account houden.',
            unknown:
                'Het verschil is niet te beoordelen omdat een standaardfout ontbreekt.',
            'within-noise':
                'Het verschil valt binnen de ruis van de simulatie.',
        },
        slotRateHazardFree:
            'Het tempo van een vers account is het gemiddelde rendement per plek uit de DP, dat geen overgangskans naar live meerekent, terwijl het tempo bij het houden van dit account jouw overgangskans wel meerekent.',
        slotRateTriggerFree:
            'Het tempo van een vers account is het gemiddelde rendement per plek uit de DP, dat geen trigger op het payouttotaal meerekent, terwijl het tempo bij het houden van dit account de bevestigde trigger van de firm wel meerekent.',
        title: 'Houden of een vers account starten',
        verdict: {
            keep: 'Houd dit account',
            'switch-beats-keep':
                'Een vers account zou beter zijn dan dit account houden',
        },
    },
    rulebookFailed:
        'Je regelboek kon niet worden geladen, dus de cijfers vanaf deze stand kunnen niet worden berekend: {reason}',
    rulebookPending:
        'Je regelboek is nog niet geladen, dus de cijfers vanaf deze stand kunnen nog niet worden berekend.',
};
