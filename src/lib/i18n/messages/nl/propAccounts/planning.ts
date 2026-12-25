import { type nextSlotMessages } from '~/lib/i18n/messages/en/propAccounts/planning';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchNextSlotMessages: Translated<typeof nextSlotMessages> = {
    capScopeUnverified:
        'het is niet bekend hoeveel accounts {firm} in totaal toestaat',
    cooldown: 'je moet bij {firm} wachten omdat je een live account verloor',
    disclosure: {
        batchLoss:
            'De kans om je bankroll te verliezen gebruikt de gemiddelde payout, dus die is iets te laag.',
        ledgerOnly:
            '{count, plural, one {{count, number} account zonder plan telt} other {{count, number} accounts zonder plan tellen}} niet mee.',
        ledgerOnlyInCapacity:
            '{count, plural, one {{count, number} account zonder plan telt} other {{count, number} accounts zonder plan tellen}} mee voor de accounts die je per dag handelt, niet voor de limiet van de firm.',
        noBankroll:
            'Je hebt geen bankroll ingevuld, dus die telt hier niet mee.',
        optimumBust:
            'Het payoutbedrag met het hoogste netto kan ook meer accounts kosten. Bekijk ze allebei.',
        slotsUpperBound:
            'Accounts om te kopen is een maximum: evals die je nog hebt, kunnen ook funded worden.',
        unsized:
            'Zonder instrument en stop worden risico’s niet op hele contracten afgerond.',
    },
    engineFailed: 'de berekening is mislukt: {reason}',
    enginePending: 'de berekening loopt nog',
    firmPaused: 'je hebt {firm} op {since} gepauzeerd',
    firmRetired: 'je bent op {since} met {firm} gestopt',
    liveExclusivity:
        'je bent live bij {firm}, dus je kunt daar geen evals kopen',
    liveTriggerDiscretionary:
        '{firm} kan een account op elk moment live zetten, dus payouts kunnen eerder stoppen',
    liveTriggerUnverified:
        'het is niet bekend wanneer {firm} een account live zet, dus payouts kunnen eerder stoppen',
    noFreeSlot: 'je hebt al {used} van {cap} funded accounts',
    notRankable: 'niet in de lijst: {reason}',
    unaffordable:
        'één poging kost {cost}, meer dan je bankroll van {available}',
};
