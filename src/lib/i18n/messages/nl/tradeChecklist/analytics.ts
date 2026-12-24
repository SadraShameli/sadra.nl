import { type tradeChecklistAnalyticsMessages } from '~/lib/i18n/messages/en/tradeChecklist/analytics';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistAnalyticsMessages: Translated<
    typeof tradeChecklistAnalyticsMessages
> = {
    acrossWithR: 'over {outcomes} met R',
    averageOutcome: 'Gem. resultaat in R',
    averageOverR: 'gem. R over {outcomes} met R',
    calibrationEmptyDescription:
        'Leg resultaten met een R-waarde vast om te zien of het cijfer A echt beter presteert dan B.',
    calibrationTitle:
        'Kalibratie van je cijfers (gem. resultaat in R per cijfer)',
    cohortCaption:
        '{count, plural, one {# trade} other {# trades}} · {averageR} gem.',
    cohortsMissing:
        'Er zijn minstens 3 vastgelegde resultaten per groep nodig (plan gevolgd en afgeweken).',
    cohortsMissingDetail:
        'Gebruik het onderdeel “Details van de uitvoering” als je resultaten vastlegt.',
    component: 'Onderdeel',
    correlationEmptyDescription:
        'Beoordeel meer setups en leg de resultaten vast om dit onderdeel te vergelijken.',
    correlationEmptyTitle: 'Nog niet genoeg resultaten',
    correlationFilter: 'Onderdeel voor de correlatie',
    correlationInfo:
        'Gegroepeerd op het % van het maximum dat het onderdeel haalde. Hogere groepen horen een hogere gem. R op te leveren als het onderdeel edge heeft.',
    correlationTitle: 'Correlatie met de score per onderdeel',
    cumulativeEmptyDescription:
        'Leg resultaten met een R-waarde vast om de equity curve te zien.',
    cumulativeEmptyTitle: 'Nog geen resultaten in R',
    cumulativeR: 'Cumulatieve R',
    cumulativeTitle: 'Cumulatieve R door de tijd',
    currentStreak: 'Huidige reeks',
    deviated: 'Afgeweken',
    deviationDetail: '{count, number} · WR {winRate}',
    deviationsEmptyDescription:
        'Afwijkingen die je aangeeft bij het vastleggen van resultaten verschijnen hier.',
    deviationsEmptyTitle: 'Nog geen afwijkingen',
    deviationsTitle: 'Meest voorkomende afwijkingen',
    distributionEmptyDescription:
        'Leg resultaten vast om de verdeling te zien.',
    distributionTitle: 'Verdeling van de resultaten',
    emptyDescription:
        'Beoordeel setups en leg resultaten vast om hier de analyse te zien.',
    executionTitle: 'Invloed van de uitvoering',
    expectancy: 'Expectancy',
    filters: 'Analysefilters',
    followedPlan: 'Plan gevolgd',
    followedVersusDeviated: 'Plan gevolgd of afgeweken',
    lossStreak: 'verliesreeks',
    noOutcomesReason:
        'Hiervoor is minstens één resultaat met winst, verlies of breakeven nodig.',
    noOutcomesYet: 'Nog geen resultaten',
    noRReason:
        'Hiervoor is minstens één resultaat met winst, verlies of breakeven nodig waarbij een R-waarde is vastgelegd.',
    noStreak: 'geen reeks',
    outcomeCount: '{count, plural, one {# resultaat} other {# resultaten}}',
    outcomesWithR: '{outcomes}, {withR, number} met R',
    sampleSize: 'n={count, number}',
    tradesGraded: 'Beoordeelde trades',
    unreadableDetail:
        'Hun resultaten tellen gewoon mee. Waar een detail ontbreekt, staat de beoordeling niet in de grafieken voor macrovensters, onderdelen en afwijkingen.',
    unreadableTitle:
        'De opgeslagen details van {count, plural, one {# beoordeling} other {# beoordelingen}} zijn niet volledig te lezen',
    windowsEmptyDescription:
        'Neem trades binnen macrovensters en leg de resultaten vast om de prestaties per venster te zien.',
    windowsEmptyTitle: 'Nog geen resultaten per venster',
    windowsTitle: 'Prestaties per macrovenster',
    winRateByGradeEmptyDescription:
        'Leg resultaten met winst, verlies of breakeven vast om het winstpercentage per cijfer te zien.',
    winRateByGradeTitle: 'Winstpercentage per cijfer',
    winStreak: 'winstreeks',
};
