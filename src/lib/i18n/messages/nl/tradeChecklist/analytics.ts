import { type tradeChecklistAnalyticsMessages } from '~/lib/i18n/messages/en/tradeChecklist/analytics';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistAnalyticsMessages: Translated<
    typeof tradeChecklistAnalyticsMessages
> = {
    averageOutcome: 'Gemiddeld resultaat (R)',
    averageOverR: 'Gemiddelde R over {outcomes}',
    calibrationEmptyDescription:
        'Leg resultaten met R vast om te zien of A-trades het beter doen dan B-trades.',
    calibrationTitle: 'Gemiddeld resultaat per beoordeling (R)',
    cohortCaption:
        '{count, plural, one {# trade} other {# trades}} · gemiddeld {averageR}',
    cohortCaptionWithoutR:
        '{count, plural, one {# trade} other {# trades}} zonder resultaat in R',
    cohortsMissing:
        'Hiervoor zijn minstens 3 resultaten nodig waarbij je het plan volgde en 3 waarbij je afweek.',
    cohortsMissingDetail:
        'Beantwoord “Heb je het plan gevolgd?” als je een resultaat vastlegt.',
    component: 'Onderdeel',
    correlationEmptyDescription:
        'Leg meer resultaten vast om dit onderdeel te vergelijken.',
    correlationEmptyTitle: 'Nog niet genoeg resultaten',
    correlationInfo:
        'Trades zijn gegroepeerd op hun score voor dit onderdeel. Als het onderdeel ertoe doet, hebben hogere scores een beter gemiddeld resultaat.',
    correlationTitle: 'Resultaat per score van elk onderdeel',
    cumulativeEmptyDescription:
        'Leg resultaten met R vast om te zien hoe ze optellen.',
    cumulativeEmptyTitle: 'Nog geen resultaten in R',
    cumulativeR: 'Totale R',
    cumulativeTitle: 'Totaal resultaat in de tijd (R)',
    deviated: 'Afgeweken',
    deviation: 'Afwijking',
    deviationsEmptyDescription:
        'Afwijkingen die je bij een resultaat vastlegt, verschijnen hier.',
    deviationsEmptyTitle: 'Nog geen afwijkingen',
    deviationsTitle: 'Meest voorkomende afwijkingen',
    distributionTitle: 'Winst, verlies en break-even',
    emptyDescription:
        'Beoordeel setups en leg de resultaten vast om ze hier te zien.',
    executionTitle: 'Het plan volgen',
    expectancy: 'Gemiddeld per trade',
    followedPlan: 'Plan gevolgd',
    followedVersusDeviated: 'Plan gevolgd of niet',
    noAssessmentsWithPlan: 'Nog geen trades met dit plan',
    noOutcomesDescription:
        'Open een trade in het journal en leg het resultaat vast.',
    noOutcomesWithPlan: 'Nog geen resultaten met dit plan',
    noOutcomesYet: 'Nog geen resultaten',
    noRReason: 'Hiervoor is minstens één resultaat met een R-waarde nodig.',
    openJournal: 'Journal openen',
    outcomeCount: '{count, plural, one {# resultaat} other {# resultaten}}',
    outcomesWithR: '{outcomes}, {withR, number} met R',
    shareOfPoints: 'Deel van de behaalde punten',
    showAllDeviations: 'Alle {count, number} tonen',
    trades: 'Trades',
    tradesGraded: 'Beoordeelde trades',
    unreadableDetail:
        'Hun resultaten tellen mee, maar ze ontbreken in de grafieken per tijdvak, onderdeel en afwijking.',
    unreadableTitle:
        'Sommige details van {count, plural, one {# trade} other {# trades}} zijn niet te lezen',
    windowsEmptyDescription:
        'Leg resultaten vast van trades binnen je handelstijden om de tijdvakken te vergelijken.',
    windowsEmptyTitle: 'Nog geen resultaten per tijdvak',
    windowsTitle: 'Winstpercentage per tijdvak',
    winRateByGradeTitle: 'Winstpercentage per beoordeling',
    winRateShort: 'Winst%',
    winRateValue: '{winRate} winst',
    withTradeCount: '{name} (aantal trades)',
};
