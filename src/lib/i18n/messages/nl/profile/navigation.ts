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
        liftingTracker: 'Trainingstracker',
        overview: 'Overzicht',
        propAccounts: 'Prop-accounts',
        propCalculator: 'Prop-calculator',
        resumes: 'Cv’s',
        sensorHub: 'Sensor Hub',
        tradeChecklist: 'Trade-checklist',
        users: 'Gebruikers',
    },
};
