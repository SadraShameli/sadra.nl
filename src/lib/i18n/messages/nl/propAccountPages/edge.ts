import { type edgePageMessages } from '~/lib/i18n/messages/en/propAccountPages/edge';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchEdgePageMessages: Translated<typeof edgePageMessages> = {
    basis: 'Gebaseerd op <strong>{sampleSize}</strong> {count, plural, one {trade} other {trades}} uit je journal. Break-even telt als niet gewonnen.',
    carriesMeasured:
        'Gebruikt je eigen winstpercentage en opbrengst/risico van {rr}:1, uit {sampleSize, select, 1 {1 trade} other {{sampleSize} trades}}.',
    carriesWinRate:
        'Gebruikt je eigen winstpercentage. De opbrengst/risico van {rr}:1 komt uit je regelboek.',
    drift: {
        above: 'Beter dan je regelboek',
        below: 'Slechter dan je regelboek',
        'no-trades': 'Nog geen trades',
        'too-few-trades': 'Te weinig trades om iets te zeggen',
        'within-noise': 'Ongeveer gelijk',
    },
    driftInfo: {
        flagged:
            'Je ziet alleen “beter” of “slechter” als het verschil te groot is voor toeval ({standardErrors} keer de marge).',
        minimum:
            'Daarvoor zijn minstens {minimum} verwachte winsten en {minimum} verliezen nodig.',
        title: 'Wanneer het als anders telt',
    },
    emptyDescription:
        'Leg de resultaten van je trades vast in het journal om ze hier te zien.',
    emptyTitle: 'Geen trades om te vergelijken',
    expectancy: {
        description:
            'Wat je gemiddeld per trade verdient, in R. Je regelboek verwacht {rr}:1.',
        title: 'Gemiddeld per trade',
    },
    filters: {
        days: 'Datums',
        daysPlaceholder: 'Elke datum',
        label: 'Filters',
    },
    lead: 'Je echte resultaten naast wat je regelboek verwacht.',
    loadFailed: 'Je resultaten konden niet worden geladen',
    metaDescription: 'Je echte resultaten naast wat je regelboek verwacht.',
    metaTitle: 'Edge',
    metric: {
        assumed: 'Je regelboek',
        interval:
            'Tussen {lower} en {upper}, uit {sampleSize, select, 1 {1 trade} other {{sampleSize} trades}}',
        noObserved: 'Geen enkele trade in deze periode heeft een resultaat.',
        observed: 'Je journal',
        standardError: 'Marge ± {error}',
    },
    openJournal: 'Journal openen',
    readOnly:
        'Alleen om te vergelijken. Dit verandert nooit je regelboek of je advies.',
    title: 'Edge',
    truncatedDetail:
        'Alleen je laatste {limit} trades tellen mee. Kies een kortere periode om oudere te zien.',
    truncatedTitle: 'Alleen de laatste trades tellen mee',
    tryMeasured: 'Mijn eigen winstpercentage in de calculator gebruiken',
    winRate: {
        description: 'Hoeveel van je trades je wint.',
        title: 'Winstpercentage',
    },
};
