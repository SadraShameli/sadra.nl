import { type contactErrorMessages } from '~/lib/i18n/messages/en/errors/contact';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchContactErrorMessages: Translated<
    typeof contactErrorMessages
> = {
    email: 'Vul een geldig e-mailadres in.',
    emailRequired: 'Vul je e-mailadres in.',
    messageRequired: 'Vul je bericht in.',
    messageTooLong: 'Je bericht is te lang.',
    messageTooShort: 'Schrijf minstens {min, number} tekens.',
    nameOneLine: 'Zet je naam op één regel.',
    nameRequired: 'Vul je naam in.',
    nameTooLong: 'Je naam is te lang.',
    sendFailed:
        'Je bericht kan nu niet worden verstuurd. Probeer het later opnieuw.',
    tooMany: 'Te veel berichten. Probeer het later opnieuw.',
};
