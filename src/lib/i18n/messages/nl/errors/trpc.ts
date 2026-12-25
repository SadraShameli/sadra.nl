import { type trpcErrorMessages } from '~/lib/i18n/messages/en/errors/trpc';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTrpcErrorMessages: Translated<typeof trpcErrorMessages> = {
    forbidden: 'Je hebt hier geen toegang toe',
    inputInvalid: 'Iets in je invoer klopt niet. Controleer de velden.',
    internal: 'Er ging hier iets mis. Probeer het opnieuw.',
    unauthorized: 'Log in om verder te gaan',
    unreachable:
        'Geen verbinding. Controleer je internet en probeer het opnieuw.',
    valueInvalid: 'Controleer het veld “{field}”',
    valueUnreadable: 'Het veld “{field}” kan niet worden gelezen',
};
