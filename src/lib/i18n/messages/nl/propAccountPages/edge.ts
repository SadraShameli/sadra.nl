import { type edgePageMessages } from '~/lib/i18n/messages/en/propAccountPages/edge';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchEdgePageMessages: Translated<typeof edgePageMessages> = {
    basis: 'Gebaseerd op <strong>n = {sampleSize}</strong> {count, plural, one {trade} other {trades}} uit je journal met een vastgelegd resultaat; een breakeven telt als een trade die niet won.',
    carriesMeasured:
        'Neemt je gemeten winstpercentage over en je gemeten reward:risk van 1:{rr}, uit n = {sampleSize} winsten en verliezen.',
    carriesWinRate:
        'Neemt je gemeten winstpercentage over. De reward:risk van 1:{rr} blijft de aanname uit het regelboek en is niet gemeten uit je trades.',
    drift: {
        above: 'Boven de aanname',
        below: 'Onder de aanname',
        'no-trades': 'Nog geen trades',
        'too-few-trades': 'Te weinig trades om iets te zeggen',
        'within-noise': 'Binnen de ruis',
    },
    driftInfo: {
        flagged:
            'Een afwijking wordt alleen gemeld als het journal meer dan {standardErrors} standaardfouten van de aanname af zit. De standaardfout is berekend bij het aangenomen winstpercentage en de aangenomen reward:risk.',
        minimum:
            'Dat gebeurt pas als het journal genoeg trades bevat om bij dat winstpercentage minstens {minimum} winsten en {minimum} verliezen te verwachten.',
        title: 'Wanneer een afwijking wordt gemeld',
    },
    emptyDescription:
        'Geen enkele trade in deze periode heeft een vastgelegde winst, verlies of breakeven met een resultaat in R.',
    emptyTitle: 'Geen trades om te vergelijken',
    expectancy: {
        description:
            'Gemiddelde R per meegetelde trade; de 1:{rr} en het winstpercentage uit het regelboek bepalen de aanname.',
        title: 'Expectancy',
    },
    filters: {
        days: 'Journaldagen',
        daysPlaceholder: 'Alle journaldagen',
        label: 'Journalfilters',
    },
    lead: 'Het winstpercentage en de expectancy uit je journal naast het winstpercentage en de reward:risk waar je regelboek van uitgaat.',
    loadFailed: 'De edge uit je journal kon niet worden geladen',
    loading: 'De edge uit je journal wordt geladen',
    metaDescription:
        'Het winstpercentage en de expectancy uit je tradejournal naast de aannames in je regelboek, alleen ter informatie.',
    metaTitle: 'Edge uit je journal',
    metric: {
        assumed: 'Aanname in je regelboek',
        interval: '95%-BI {lower} tot {upper}, n = {sampleSize}',
        noObserved:
            'Geen enkele trade in deze periode heeft een vastgelegd resultaat voor dit cijfer.',
        observed: 'Je journal',
        standardError: 'standaardfout {error}',
    },
    openJournal: 'Tradejournal openen',
    readOnly:
        'Alleen ter informatie: cijfers uit je journal veranderen nooit je regelboek of het sizingadvies.',
    title: 'Edge uit je journal',
    truncatedDetail:
        'Meer dan {limit} trades uit je journal passen hierbij, dus alleen de laatste {limit} tellen mee. Kies een kortere periode om oudere trades mee te nemen.',
    truncatedTitle: 'Alleen de laatste trades tellen mee',
    tryMeasured: 'Mijn gemeten winstpercentage in de calculator proberen',
    winRate: {
        description: 'Aandeel van de meegetelde trades dat won.',
        title: 'Winstpercentage',
    },
};
