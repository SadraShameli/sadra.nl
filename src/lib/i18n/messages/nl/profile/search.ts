import { type profileSearchMessages } from '~/lib/i18n/messages/en/profile/search';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileSearchMessages: Translated<
    typeof profileSearchMessages
> = {
    description: 'Doorzoek de pagina’s van je profiel en de tools ernaast.',
    empty: 'Niets gevonden',
    placeholder: 'Pagina’s en tools zoeken',
    title: 'Zoeken',
};
