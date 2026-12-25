import { type edgePageMessages } from '~/lib/i18n/messages/en/propAccountPages/edge';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchEdgePageMessages: Translated<typeof edgePageMessages> = {
    basis: 'Gebaseerd op <strong>{sampleSize}</strong> {count, plural, one {trade} other {trades}} uit je journal. Break-even telt als niet gewonnen.',
    carriesMeasured:
        'Gebruikt je eigen winstpercentage en opbrengst/risico van {rr}:1, uit {sampleSize, select, 1 {1 winst of verlies} other {{sampleSize} winsten en verliezen}}. Break-eventrades tellen daarvoor niet mee.',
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
        'Beoordeel een setup met de checklist en leg het resultaat vast om het hier te zien.',
    emptyRange: {
        description: 'Kies andere datums om je resultaten te zien.',
        title: 'Geen trades op deze datums',
    },
    emptyTitle: 'Nog geen trades',
    expectancy: {
        description: 'Wat je per trade verdient, in R. Een vol verlies is -1R.',
        title: 'Gemiddeld per trade',
    },
    filters: {
        days: 'Datums',
        daysPlaceholder: 'Elke datum',
        label: 'Filters',
    },
    lead: 'Je echte resultaten naast wat je regelboek verwacht.',
    loadFailed: 'Je resultaten konden niet worden geladen',
    metric: {
        assumed: 'Je regelboek',
        noObserved: 'Geen enkele trade in deze periode heeft een resultaat.',
        observed: 'Je journal',
        standardError:
            '{hasInterval, select, true {Waarschijnlijk {lower} tot {upper}} other {Marge ± {error}}}',
    },
    readOnly:
        'Alleen om te vergelijken. Dit verandert nooit je regelboek of je advies.',
    runChecklist: 'Checklist starten',
    truncatedDetail:
        'Alleen je laatste {limit} trades tellen mee. Kies een kortere periode om oudere te zien.',
    truncatedTitle: 'Alleen de laatste trades tellen mee',
    tryMeasured: 'Openen in de calculator',
    winRate: {
        description: 'Hoeveel van je trades je wint.',
        title: 'Winstpercentage',
    },
};
