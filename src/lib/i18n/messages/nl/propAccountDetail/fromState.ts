import { type accountDetailFromStateMessages } from '~/lib/i18n/messages/en/propAccountDetail/fromState';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailFromStateMessages: Translated<
    typeof accountDetailFromStateMessages
> = {
    chain: {
        failed: '{reason}',
        pending: 'Wordt berekend…',
        position:
            'Dit account is {below, select, none {meer waard dan {above}} other {{above, select, none {hoogstens evenveel waard als {below}} other {meer waard dan {above} en hoogstens evenveel als {below}}}}}.',
        title: 'Vergeleken met een nieuw account',
        unavailable: '{step}: niet berekend: {reason}',
    },
    notModeled: 'Dit plan is niet te berekenen.',
    pathTitle: 'Volgende payout',
    personalRules: {
        note: 'Je eigen limieten voor dit account tellen mee.',
        simulated: 'Met je eigen limieten.',
        title: 'Je eigen limieten',
    },
    retire: {
        basis: {
            'average-reward-dp': 'een nieuw account met hetzelfde plan',
            simulator: 'een nieuw account met hetzelfde plan',
        },
        comparedWith: 'Vergeleken met {basis}. Dit is informatie, geen advies.',
        cost: 'Kosten van een nieuw account',
        days: '{days, select, 1 {1 dag} other {{days} dagen}}',
        daysLeft: 'Getelde dagen',
        failed: '{reason}',
        fresh: 'Een nieuw account',
        freshAfterCost: 'Een nieuw account, na de kosten',
        hazardLabel: 'Hoe dit is berekend',
        keeping: 'Dit account houden',
        notComparable: {
            hazard: 'Niet te vergelijken: een nieuw account telt de kans om live te gaan niet mee',
            hazardAndTrigger:
                'Niet te vergelijken: een nieuw account telt live gaan niet mee',
            trigger:
                'Niet te vergelijken: een nieuw account telt live gaan na een totaal aan payouts niet mee',
        },
        pending: 'Wordt berekend…',
        perDay: '{amount} per dag',
        perDayWithError: '{amount} ± {standardError} per dag',
        reason: {
            'no-remaining-horizon': 'Er zijn geen dagen meer om te tellen.',
            'not-capacity-bound':
                'Een nieuw account kan beter zijn, maar je kunt ze ook allebei hebben.',
            'switch-behind': 'Een nieuw account verdient minder dan dit.',
            unknown: 'Het is niet bekend welke beter is.',
            'within-noise': 'Ze zijn ongeveer even goed.',
        },
        slotRateHazardFree:
            'Het cijfer voor een nieuw account telt de kans om live te gaan niet mee.',
        slotRateTriggerFree:
            'Het cijfer voor een nieuw account telt live gaan na een totaal aan payouts niet mee.',
        title: 'Houden of opnieuw beginnen',
        verdict: {
            keep: 'Houd dit account',
            'switch-beats-keep': 'Een nieuw account zou meer verdienen',
        },
    },
    rulebookFailed:
        'Niet berekend, omdat je regelboek niet kon worden geladen: {reason}',
    rulebookPending: 'Wordt berekend zodra je regelboek geladen is.',
};
