import { type trpcErrorMessages } from '~/lib/i18n/messages/en/errors/trpc';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTrpcErrorMessages: Translated<typeof trpcErrorMessages> = {
    forbidden: 'Je hebt hier geen toegang toe',
    inputInvalid: 'De invoer is niet geldig',
    internal: 'Interne serverfout',
    unauthorized: 'Log in om verder te gaan',
    valueInvalid: 'Het veld "{field}" heeft een ongeldige waarde',
    valueUnreadable: 'Het veld "{field}" kan niet worden gelezen',
};
