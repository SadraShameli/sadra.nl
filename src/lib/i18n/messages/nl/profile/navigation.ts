import { type profileNavigationMessages } from '~/lib/i18n/messages/en/profile/navigation';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileNavigationMessages: Translated<
    typeof profileNavigationMessages
> = {
    groups: {
        admin: 'Beheer',
        lifting: 'Krachttraining',
        trading: 'Trading',
        workspace: 'Werkruimte',
    },
    items: {
        account: 'Account',
        accounting: 'Boekhouding',
        exercises: 'Oefeningen',
        journal: 'Journal',
        liftingSettings: 'Instellingen krachttraining',
        overview: 'Overzicht',
        programs: 'Programma’s',
        propAccounts: 'Prop-accounts',
        resumes: 'Cv’s',
        sensorHub: 'Sensor Hub',
        tradeChecklist: 'Trade-checklist',
        tradingPlans: 'Tradingplannen',
        users: 'Gebruikers',
        workouts: 'Trainingen',
    },
};
