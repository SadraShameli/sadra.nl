import { type validationErrorMessages } from '~/lib/i18n/messages/en/errors/validation';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchValidationErrorMessages: Translated<
    typeof validationErrorMessages
> = {
    atLeast: 'Vul {min, number} of meer in',
    atMost: 'Vul {max, number} of minder in',
    enterNumber: 'Vul een getal in',
    enterPositiveNumber: 'Vul een getal boven 0 in',
    enterWholeNumber: 'Vul een heel getal in',
    groupsWithinAccounts: 'Gebruik niet meer groepen dan accounts',
    pickOne: 'Kies er een',
};
