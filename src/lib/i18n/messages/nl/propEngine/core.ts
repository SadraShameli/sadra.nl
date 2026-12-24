import { type propEngineCoreMessages } from '~/lib/i18n/messages/en/propEngine/core';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineCoreMessages: Translated<
    typeof propEngineCoreMessages
> = {
    consistency: {
        doublesTarget:
            'verhoogt bij overtreding het doel tot boven 2x de beste dag',
        failsOnNetLoss: 'faalt bij een cyclus met nettoverlies',
        inclusive: 'inclusief',
        qualified: '{share} ({qualifiers})',
    },
    fundedReset: {
        eligibility: {
            'no-payout-ever-requested':
                'alleen zolang het account nooit een payout heeft aangevraagd',
        },
        mechanics:
            'Als je hem neemt, wordt elke overtreding die dat toelaat (geen sluiting door inactiviteit) dezelfde dag teruggezet naar het startsaldo, de drawdown en de handelsdagen van het begin, en tellen de kosten mee in netto, totale kosten en kosten per funded account. Een gereset account dat het daarna redt, telt als overlevend; verloren in funded telt alleen een overtreding die niet te resetten was.',
        terms: '{label}: {fee} per keer, tot {max} per account, {eligibility}, binnen {days} kalenderdagen na een overtreding',
        termsWithMechanics: '{terms}. {mechanics}',
    },
    fundedStartTierContractLimit: 'de funded contractlimiet op het startniveau',
    ladderIgnoredInput: {
        fundedPhase: 'beoordeelt alleen de evaluatie, niet de funded fase',
        idleDays: 'handelt elke dag en modelleert geen dagen zonder trade',
        maxAttempts:
            'rekent onbeperkt nieuwe pogingen mee in de kosten per funded account',
        ownLadder: 'bouwt eigen eval-ladders uit het rung-raster',
        pathGranularity: 'bepaalt elke trade met één trekking winst/verlies',
        rebuyLag:
            'modelleert niet hoeveel dagen een accountplek leeg staat tussen pogingen',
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
        qualifying: '{days} kwalificerende dagen',
        qualifyingPerCycle:
            '{days} kwalificerende dagen, daarna {perCycle} per payoutcyclus',
    },
    planAvailability: {
        'call-up-only': 'alleen op uitnodiging',
        discontinued: 'niet meer te koop',
        purchasable: 'te koop',
        'sale-unconfirmed': 'verkoop niet bevestigd',
    },
    roiBasis: {
        'annualised-on-cost': 'Jaarlijkse ROI op kosten',
        'total-on-cost': 'ROI op kosten',
    },
};
