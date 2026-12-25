import { type accountDetailPagesMessages } from '~/lib/i18n/messages/en/propAccountDetail/pages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailPagesMessages: Translated<
    typeof accountDetailPagesMessages
> = {
    detail: {
        description: 'De regels, saldo’s, payouts en kosten van dit account.',
    },
    edit: {
        back: 'Terug naar het account',
        description:
            'Wijzig het plan, de gegevens en de limieten van dit account.',
        lead: 'Wijzig het plan, de gegevens en de limieten van dit account.',
        titleNamed: '{account} bewerken',
    },
    new: {
        back: 'Terug naar de accounts',
        description: 'Voeg een account van een prop firm toe.',
        lead: 'Kies de firm en het plan en vul daarna je saldo van vandaag in.',
        title: 'Account toevoegen',
    },
};
