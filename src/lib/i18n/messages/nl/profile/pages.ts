import { type profilePagesMessages } from '~/lib/i18n/messages/en/profile/pages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfilePagesMessages: Translated<
    typeof profilePagesMessages
> = {
    account: {
        description:
            'Je gegevens, je wachtwoord en de apparaten waarop je bent ingelogd.',
        title: 'Account',
    },
    exercises: {
        description: 'Oefeningen die je zelf hebt toegevoegd.',
        title: 'Oefeningen',
    },
    liftingSettings: {
        description:
            'Eenheden, rusttijd en schijven voor alle pagina’s van krachttraining.',
        title: 'Instellingen',
    },
    overview: {
        description: 'Je trading, krachttraining en account in één oogopslag.',
        title: 'Overzicht',
    },
    programs: {
        description:
            'Programma’s die je volgt en programma’s die je zelf hebt gemaakt.',
        title: 'Programma’s',
    },
    sensorHub: {
        description: 'Je apparaten, metingen en opnames.',
        title: 'Sensor Hub',
    },
    tradingPlans: {
        description: 'De checklist beoordeelt elke trade met het actieve plan.',
        title: 'Tradingplannen',
    },
    users: {
        description: 'Iedereen met een account.',
        title: 'Gebruikers',
    },
    workouts: {
        description: 'Elke training die je hebt gelogd.',
        title: 'Trainingen',
    },
};
