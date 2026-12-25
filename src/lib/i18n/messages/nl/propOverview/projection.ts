import { type propOverviewProjectionMessages } from '~/lib/i18n/messages/en/propOverview/projection';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewProjectionMessages: Translated<
    typeof propOverviewProjectionMessages
> = {
    accounts:
        '{count, plural, one {{count, number} account} other {{count, number} accounts}} gesimuleerd',
    accountsCapped:
        '{simulated} van {requested} accounts gesimuleerd, het meeste dat dit plan toestaat',
    breakEven: '{months, select, 1 {1 maand} other {{months} maanden}}',
    breakEvenHeader: 'Break-even na',
    chartTitle: '{plan}: netto per maand',
    creditBasis: 'Telt alleen payouts die je ontvangt.',
    disclosure: {
        freshStart:
            'Begint met nieuwe accounts en je regelboek, niet met je saldo’s van vandaag.',
        fromState:
            'Cijfers voor de accounts die je nu hebt, staan onder “Volgende payout”.',
        independent: 'Elk account neemt zijn eigen trades.',
        noCredit:
            'Een payout die aan het einde nog openstaat telt niet mee, dus dit wijkt af van “Verwacht netto”.',
        noInstrument:
            'Zonder instrument en stop worden risico’s niet op hele contracten afgerond.',
    },
    emptyTitle: 'Nog geen accounts met een plan',
    everPositive: 'Kans op break-even',
    failed: 'Dit kon niet worden berekend: {error}',
    finalNegative: 'Kans op verlies',
    finalNetMedian: 'Netto aan het einde',
    finalNetP10: 'Slecht scenario',
    finalNetP90: 'Goed scenario',
    horizon: '{days} handelsdagen',
    medianPayouts: 'Payouts',
    medianSpend: 'Uitgaven',
    noPlans: 'Geen van je plannen is te berekenen.',
    notHonoured: 'Niet meegeteld voor {plan}',
    notReached: 'Niet in deze periode',
    rulebookFailed: 'Niet berekend: je {sources} is niet geladen.',
    rulebookPending: 'Wordt berekend zodra je {sources} is geladen.',
    startBasis: 'Begint met nieuwe accounts',
    tradesPerDay:
        'Trades per dag: {evalTrades} in de eval, {fundedTrades} als je funded bent',
};
