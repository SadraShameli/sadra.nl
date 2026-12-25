import { type profilePagesMessages } from '~/lib/i18n/messages/en/profile/pages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfilePagesMessages: Translated<
    typeof profilePagesMessages
> = {
    account: {
        description:
            'Je gegevens, je wachtwoord en de apparaten waarop je bent ingelogd.',
    },
    liftingSettings: {
        description:
            'Eenheden, rusttijd en schijven voor alle pagina’s van krachttraining.',
    },
    overview: {
        description: 'Je trading, krachttraining en account in één oogopslag.',
    },
    sensorHub: {
        description: 'Je apparaten, metingen en opnames.',
    },
    tradingPlans: {
        description: 'De checklist beoordeelt elke trade met het actieve plan.',
        title: 'Tradingplannen',
    },
    users: {
        description: 'Iedereen met een account.',
    },
};
