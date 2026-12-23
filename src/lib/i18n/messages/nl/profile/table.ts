import { type profileTableMessages } from '~/lib/i18n/messages/en/profile/table';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileTableMessages: Translated<
    typeof profileTableMessages
> = {
    empty: 'Nog geen {noun}',
    loadFailed: 'Kan {noun} niet laden.',
    refreshFailed: 'Kan {noun} niet vernieuwen.',
};
