import { type validationErrorMessages } from '~/lib/i18n/messages/en/errors/validation';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchValidationErrorMessages: Translated<
    typeof validationErrorMessages
> = {
    atLeast: 'Vul {min, number} of meer in',
    atMost: 'Vul {max, number} of minder in',
    below: 'Vul een getal onder {bound, number} in',
    dollarsAbove: 'Vul een bedrag boven {bound, number, usd} in',
    dollarsAndCents: 'Vul een dollarbedrag met maximaal 2 decimalen in',
    dollarsAtLeast: 'Vul een bedrag van minstens {min, number, usd} in',
    dollarsAtMost: 'Vul een bedrag van hoogstens {max, number, usd} in',
    enterNumber: 'Vul een getal in',
    enterPositiveNumber: 'Vul een getal boven 0 in',
    enterWholeNumber: 'Vul een heel getal in',
    groupsWithinAccounts: 'Gebruik niet meer groepen dan accounts',
    pickOne: 'Kies er een',
};
