import { type profilePagesMessages } from '~/lib/i18n/messages/en/profile/pages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfilePagesMessages: Translated<
    typeof profilePagesMessages
> = {
    account: {
        description: 'Je gegevens, wachtwoord en ingelogde apparaten',
        title: 'Account',
    },
    exercises: {
        description: 'Oefeningen die je zelf hebt toegevoegd',
        title: 'Oefeningen',
    },
    liftingSettings: {
        description: 'Standaardwaarden voor alle krachttrainingstools',
        title: 'Instellingen krachttraining',
    },
    overview: {
        description: 'Je trading, krachttraining en account in één oogopslag.',
        title: 'Profiel',
    },
    programs: {
        description:
            'Je inschrijvingen en de programma’s die je zelf hebt gemaakt',
        title: 'Programma’s',
    },
    sensorHub: {
        description: 'Apparaten, metingen en opnames',
        title: 'Sensor Hub',
    },
    tradingPlans: {
        description:
            'De checklist beoordeelt elke trade volgens het actieve plan',
        title: 'Tradingplannen',
    },
    users: {
        description: 'Iedereen met een account',
        title: 'Gebruikers',
    },
    workouts: {
        description: 'Elke training die je hebt gelogd',
        title: 'Trainingen',
    },
};
