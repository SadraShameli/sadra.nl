import { type propEngineCoreMessages } from '~/lib/i18n/messages/en/propEngine/core';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineCoreMessages: Translated<
    typeof propEngineCoreMessages
> = {
    consistency: {
        doublesTarget:
            'bij overtreding wordt het doel meer dan twee keer je beste dag',
        failsOnNetLoss: 'geen payout na verlies',
        inclusive: 'precies dit deel is ook te veel',
        qualified: '{share} ({qualifiers})',
    },
    fundedReset: {
        eligibility: {
            'no-payout-ever-requested': 'alleen voor de eerste payout',
        },
        mechanics:
            'Het account gaat dezelfde dag terug naar het beginsaldo. De kosten tellen mee.',
        terms: '{label}: {fee} per keer, hoogstens {max} per account, {eligibility}, binnen {days} dagen',
        termsWithMechanics: '{terms}. {mechanics}',
    },
    fundedStartTierContractLimit: 'de contractlimiet aan het begin',
    ladderIgnoredInput: {
        fundedPhase: 'dit kijkt alleen naar de eval',
        idleDays: 'hier wordt elke dag gehandeld',
        maxAttempts: 'hier zijn pogingen onbeperkt',
        ownLadder: 'hier worden eigen ladders gemaakt',
        pathGranularity: 'hier telt alleen gewonnen of verloren',
        rebuyLag: 'hier tellen de dagen tussen pogingen niet mee',
    },
    payoutDayGate: {
        calendar:
            '{days} kalenderdagen vanaf de eerste trade, opnieuw vanaf elke payout',
        calendarOfCycle:
            '{days} kalenderdagen vanaf de eerste trade, en opnieuw vanaf de eerste trade na elke payout',
        calendarOfCyclePerCycle:
            '{days} kalenderdagen vanaf de eerste trade, daarna {perCycle} vanaf de eerste trade na elke payout',
        calendarPerCycle:
            '{days} kalenderdagen vanaf de eerste trade, daarna {perCycle} vanaf elke payout',
        qualifying:
            '{days, select, 0 {Geen} 1 {1 payoutdag} other {{days} payoutdagen}}',
        qualifyingPerCycle:
            '{days, select, 0 {Geen voor de eerste payout} 1 {1 payoutdag} other {{days} payoutdagen}}, daarna {perCycle, select, 0 {geen} other {{perCycle} per payout}}',
    },
    planAvailability: {
        'call-up-only': 'Op uitnodiging',
        discontinued: 'Niet meer te koop',
        purchasable: 'Te koop',
        'sale-unconfirmed': 'Niet bekend of het te koop is',
    },
    roiBasis: {
        'annualised-on-cost': 'Rendement per jaar op evalkosten',
        'total-on-cost': 'Rendement op kosten',
    },
};
