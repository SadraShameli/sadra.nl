import { type accountDetailPagesMessages } from '~/lib/i18n/messages/en/propAccountDetail/pages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailPagesMessages: Translated<
    typeof accountDetailPagesMessages
> = {
    detail: {
        description:
            'Eén prop firm-account: de planregels, saldogeschiedenis, payouts, kosten, gebeurtenissen en meldingen.',
        title: 'Prop-account',
    },
    edit: {
        description: 'Een prop firm-account bewerken.',
        lead: 'Wijzig het plan, de details en de persoonlijke regels van dit account.',
        title: 'Account bewerken',
    },
    new: {
        description: 'Een prop firm-account toevoegen.',
        lead: 'Kies de firm en het plan en vul daarna in wat het dashboard van de firm vandaag toont.',
        title: 'Account toevoegen',
    },
};
