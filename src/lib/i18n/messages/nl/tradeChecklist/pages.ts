import { type tradeChecklistPagesMessages } from '~/lib/i18n/messages/en/tradeChecklist/pages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistPagesMessages: Translated<
    typeof tradeChecklistPagesMessages
> = {
    analytics: {
        lead: 'Achteraf in cijfers terugkijken op elke beoordeelde setup. Filter per plan, controleer of je cijfers het resultaat echt voorspellen en ontdek welke onderdelen en vensters edge hebben.',
        metaDescription:
            'Grafieken op basis van je tradejournal: winstpercentage per cijfer, kalibratie van je cijfers, cumulatieve R, prestaties per venster en correlatie met de score per onderdeel.',
        metaTitle: 'Analyse van je trades',
        title: 'Analyse',
    },
    calendar: {
        lead: 'Je handelsdagen in één oogopslag. Klik op een dag om de beoordelingen van die dag in het journal te bekijken.',
        metaDescription:
            'Kalender met een heatmap van je handelsdagen, plus je huidige en beste winst- en verliesreeksen.',
        metaTitle: 'Tradekalender',
        title: 'Kalender',
    },
    checklist: {
        lead: 'Loop de entrycriteria van je plan onderdeel voor onderdeel door. Je krijgt een cijfer van A+→F en een advies om de trade te nemen of over te slaan, en het resultaat komt in je journal om achteraf te analyseren.',
        metaDescription:
            'Een checklist voor je trade die je setup toetst aan je eigen tradingplan en een cijfer geeft met een advies om de trade te nemen of over te slaan.',
        title: 'Tradechecklist',
    },
    journal: {
        lead: 'Filter, zoek en bekijk elke beoordeling die je ooit hebt gemaakt.',
        metaDescription:
            'Doorzoekbare geschiedenis van elke beoordeelde setup, met filters op mentale signalen, venster en resultaat.',
        metaTitle: 'Tradejournal',
        title: 'Journal',
    },
    prep: {
        lead: 'De disciplinetoets voordat je de muis zelfs maar aanraakt. Vink af wat je vandaag hebt voorbereid en laat je reeks voor zich spreken.',
        metaDescription:
            'Een dagelijkse checklist voor je voorbereiding voor de markt opent, met een disciplinescore en de geschiedenis van de laatste 30 dagen.',
        metaTitle: 'Voorbereiding voor de markt opent',
        title: 'Voorbereiding voor de markt opent',
    },
    section: 'De tradechecklist',
};
