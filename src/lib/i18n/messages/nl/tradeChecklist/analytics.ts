import { type tradeChecklistAnalyticsMessages } from '~/lib/i18n/messages/en/tradeChecklist/analytics';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistAnalyticsMessages: Translated<
    typeof tradeChecklistAnalyticsMessages
> = {
    acrossWithR: 'Over {outcomes} met R',
    averageOutcome: 'Gemiddeld resultaat (R)',
    averageOverR: 'Gemiddelde R over {outcomes}',
    calibrationEmptyDescription:
        'Leg resultaten met R vast om te zien of A-trades het beter doen dan B-trades.',
    calibrationTitle: 'Gemiddeld resultaat per cijfer (R)',
    cohortCaption:
        '{count, plural, one {# trade} other {# trades}} · gemiddeld {averageR}',
    cohortsMissing:
        'Hiervoor zijn minstens 3 resultaten nodig waarbij je het plan volgde en 3 waarbij je afweek.',
    cohortsMissingDetail:
        'Vul “Details van de uitvoering” in als je een resultaat vastlegt.',
    component: 'Onderdeel',
    correlationEmptyDescription:
        'Leg meer resultaten vast om dit onderdeel te vergelijken.',
    correlationEmptyTitle: 'Nog niet genoeg resultaten',
    correlationFilter: 'Onderdeel',
    correlationInfo:
        'Trades zijn gegroepeerd op hun score voor dit onderdeel. Als het onderdeel ertoe doet, hebben hogere scores een beter gemiddeld resultaat.',
    correlationTitle: 'Resultaat per score van elk onderdeel',
    cumulativeEmptyDescription:
        'Leg resultaten met R vast om te zien hoe ze optellen.',
    cumulativeEmptyTitle: 'Nog geen resultaten in R',
    cumulativeR: 'Totale R',
    cumulativeTitle: 'Totaal resultaat in de tijd (R)',
    currentStreak: 'Trades op rij',
    deviated: 'Afgeweken',
    deviationDetail:
        '{count, plural, one {# trade} other {# trades}} · winstpercentage {winRate}',
    deviationsEmptyDescription:
        'Afwijkingen die je bij een resultaat vastlegt, verschijnen hier.',
    deviationsEmptyTitle: 'Nog geen afwijkingen',
    deviationsTitle: 'Meest voorkomende afwijkingen',
    distributionEmptyDescription:
        'Leg resultaten vast om de verdeling te zien.',
    distributionTitle: 'Winst, verlies en break-even',
    emptyDescription:
        'Beoordeel setups en leg de resultaten vast om ze hier te zien.',
    executionTitle: 'Het plan volgen',
    expectancy: 'Gemiddeld per trade',
    filters: 'Filters',
    followedPlan: 'Plan gevolgd',
    followedVersusDeviated: 'Plan gevolgd of niet',
    lossStreak: 'Verliezen op rij',
    noOutcomesReason:
        'Hiervoor is minstens één winst, verlies of break-even nodig.',
    noOutcomesYet: 'Nog geen resultaten',
    noRReason: 'Hiervoor is minstens één resultaat met een R-waarde nodig.',
    noStreak: 'Geen reeks',
    outcomeCount: '{count, plural, one {# resultaat} other {# resultaten}}',
    outcomesWithR: '{outcomes}, {withR, number} met R',
    sampleSize: '{count, plural, one {# trade} other {# trades}}',
    shareOfPoints: 'Deel van de behaalde punten',
    trades: 'Trades',
    tradesGraded: 'Beoordeelde trades',
    unreadableDetail:
        'Hun resultaten tellen mee, maar ze ontbreken in de grafieken per venster, onderdeel en afwijking.',
    unreadableTitle:
        'Sommige details van {count, plural, one {# beoordeling} other {# beoordelingen}} zijn niet te lezen',
    windowsEmptyDescription:
        'Leg resultaten vast van trades binnen je handelstijden om de vensters te vergelijken.',
    windowsEmptyTitle: 'Nog geen resultaten per venster',
    windowsTitle: 'Winstpercentage per venster',
    winRateByGradeEmptyDescription:
        'Leg resultaten vast om het winstpercentage per cijfer te zien.',
    winRateByGradeTitle: 'Winstpercentage per cijfer',
    winStreak: 'Winsten op rij',
};
