import { type validationErrorMessages } from '~/lib/i18n/messages/en/errors/validation';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchValidationErrorMessages: Translated<
    typeof validationErrorMessages
> = {
    above: 'Vul een getal boven {bound, number} in',
    atLeast: 'Vul {min, number} of meer in',
    atLeastCharacters:
        'Gebruik minstens {min, number} {min, plural, one {teken} other {tekens}}',
    atLeastItems: 'Kies er minstens {min, number}',
    atMost: 'Vul {max, number} of minder in',
    atMostCharacters:
        'Gebruik hoogstens {max, number} {max, plural, one {teken} other {tekens}}',
    atMostItems: 'Kies er hoogstens {max, number}',
    below: 'Vul een getal onder {bound, number} in',
    checkValue: 'Controleer deze waarde',
    dollarsAbove: 'Vul een bedrag boven {bound, number, usd} in',
    dollarsAndCents: 'Vul een dollarbedrag met maximaal 2 decimalen in',
    dollarsAtLeast: 'Vul een bedrag van minstens {min, number, usd} in',
    dollarsAtMost: 'Vul een bedrag van hoogstens {max, number, usd} in',
    dollarsTooLarge: 'Vul een kleiner bedrag in',
    enterDate: 'Vul een datum in, bijvoorbeeld 24 dec 2026',
    enterEmail: 'Vul een geldig e-mailadres in',
    enterLink: 'Vul een volledige link in, zoals https://example.com',
    enterName: 'Vul een naam in',
    enterNumber: 'Vul een getal in',
    enterPositiveNumber: 'Vul een getal boven 0 in',
    enterTime: 'Vul een tijd in, bijvoorbeeld 09:30',
    enterWholeNumber: 'Vul een heel getal in',
    fileTooLarge: 'Kies een kleiner bestand',
    fillIn: 'Vul dit veld in',
    groupsWithinAccounts: 'Gebruik niet meer groepen dan accounts',
    multipleOf: 'Vul een veelvoud van {step, number, exact} in',
    numberTooLarge: 'Vul een kleiner getal in',
    pickOne: 'Kies er een',
    twoDecimals: 'Vul een getal met maximaal 2 decimalen in',
};
