import { type tradeChecklistPagesMessages } from '~/lib/i18n/messages/en/tradeChecklist/pages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistPagesMessages: Translated<
    typeof tradeChecklistPagesMessages
> = {
    analytics: {
        lead: 'Wat er in je trades werkt en wat niet.',
    },
    calendar: {
        lead: 'Je resultaat per dag. Kies een dag met trades om ze te zien.',
    },
    checklist: {
        lead: 'Loop je plan langs voordat je instapt.',
        metaDescription:
            'Toets je setup aan je tradingplan en krijg een beoordeling van A+ tot F.',
    },
    journal: {
        lead: 'Elke trade die je hebt beoordeeld, de nieuwste eerst.',
    },
    prep: {
        lead: 'Vink je voorbereiding af voordat de markt opengaat.',
        metaDescription: 'Vink je voorbereiding af voordat de markt opengaat.',
    },
    section: 'Trade-checklist',
};
