import { type tradeChecklistPagesMessages } from '~/lib/i18n/messages/en/tradeChecklist/pages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistPagesMessages: Translated<
    typeof tradeChecklistPagesMessages
> = {
    analytics: {
        lead: 'Wat er in je trades werkt en wat niet.',
        metaDescription: 'Wat er in je trades werkt en wat niet.',
        metaTitle: 'Analyse',
        title: 'Analyse',
    },
    calendar: {
        lead: 'Je handelsdagen. Kies een dag om de trades te zien.',
        metaDescription:
            'Je handelsdagen en hoeveel winsten en verliezen je op rij had.',
        metaTitle: 'Kalender',
        title: 'Kalender',
    },
    checklist: {
        lead: 'Loop je plan langs voordat je instapt.',
        metaDescription:
            'Toets je setup aan je tradingplan en krijg een cijfer van A+ tot F.',
        title: 'Trade-checklist',
    },
    journal: {
        lead: 'Elke trade die je hebt beoordeeld, de nieuwste eerst.',
        metaDescription:
            'Elke trade die je hebt beoordeeld, de nieuwste eerst.',
        metaTitle: 'Journal',
        title: 'Journal',
    },
    prep: {
        lead: 'Vink je voorbereiding af voordat de markt opengaat.',
        metaDescription: 'Vink je voorbereiding af voordat de markt opengaat.',
        metaTitle: 'Voorbereiding',
        title: 'Voorbereiding',
    },
    section: 'Trade-checklist',
};
