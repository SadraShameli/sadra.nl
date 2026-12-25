import { type authErrorMessages } from '~/lib/i18n/messages/en/errors/auth';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAuthErrorMessages: Translated<typeof authErrorMessages> = {
    codeIncomplete: 'Vul alle {digits, number} cijfers in',
    codes: {
        ACCOUNT_NOT_FOUND: 'Dit account is niet gevonden.',
        BANNED_USER:
            'Je account is geblokkeerd. Neem contact op als je denkt dat dit niet klopt.',
        CREDENTIAL_ACCOUNT_NOT_FOUND: 'Dit account heeft geen wachtwoord.',
        EMAIL_CAN_NOT_BE_UPDATED:
            'Dit e-mailadres kan niet worden gebruikt. Probeer een ander.',
        EMAIL_NOT_VERIFIED:
            'Bevestig eerst je e-mailadres. De link staat in je mail.',
        INVALID_EMAIL: 'Vul een geldig e-mailadres in',
        INVALID_EMAIL_OR_PASSWORD:
            'Het e-mailadres of het wachtwoord klopt niet.',
        INVALID_PASSWORD: 'Dit wachtwoord klopt niet.',
        INVALID_TOKEN: 'Deze link werkt niet meer. Vraag een nieuwe aan.',
        PASSWORD_TOO_LONG:
            'Dit wachtwoord is te lang. Gebruik een korter wachtwoord.',
        PASSWORD_TOO_SHORT:
            'Dit wachtwoord is te kort. Gebruik een langer wachtwoord.',
        ROOT_USER_PROTECTED:
            'Alleen een eigenaar kan een eigenaar wijzigen of iemand eigenaar maken.',
        SERVER_UNREACHABLE:
            'Geen verbinding. Controleer je internet en probeer het opnieuw.',
        SESSION_EXPIRED:
            'Je bent niet meer ingelogd. Log opnieuw in om dit te doen.',
        SESSION_NOT_FRESH: 'Je bent te lang geleden ingelogd. Log opnieuw in.',
        TOKEN_EXPIRED: 'Deze link is verlopen. Vraag een nieuwe aan.',
        TOO_MANY_CODES:
            'Te veel codes geprobeerd. Gebruik de link in de e-mail.',
        USER_ALREADY_EXISTS: 'Er is al een account met dit e-mailadres.',
        USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
            'Er is al een account met dit e-mailadres. Gebruik een ander adres.',
        USER_NOT_FOUND: 'Deze gebruiker is niet gevonden.',
        YOU_ARE_NOT_ALLOWED_TO_CHANGE_USERS_ROLE:
            'Je mag de rol van gebruikers niet wijzigen.',
        YOU_ARE_NOT_ALLOWED_TO_CREATE_USERS:
            'Je mag geen gebruikers toevoegen.',
        YOU_ARE_NOT_ALLOWED_TO_DELETE_USERS:
            'Je mag geen gebruikers verwijderen.',
        YOU_ARE_NOT_ALLOWED_TO_LIST_USERS:
            'Je mag de lijst met gebruikers niet bekijken.',
        YOU_CANNOT_REMOVE_YOURSELF: 'Je kunt jezelf niet verwijderen.',
    },
    confirmPasswordRequired: 'Vul het wachtwoord nog een keer in',
    currentPasswordRequired: 'Vul je huidige wachtwoord in',
    emailRequired: 'Vul je e-mailadres in',
    nameRequired: 'Vul je naam in',
    passwordDigit: 'Gebruik minstens één cijfer',
    passwordLowercase: 'Gebruik minstens één kleine letter',
    passwordRequired: 'Vul je wachtwoord in',
    passwordsDiffer: 'De wachtwoorden zijn niet gelijk',
    passwordTooShort: 'Gebruik minstens {min, number} tekens',
    passwordUppercase: 'Gebruik minstens één hoofdletter',
    passwordWeak:
        'Dit wachtwoord is te makkelijk te raden. Maak het langer of gebruik een paar losse woorden.',
    resetTokenRequired: 'Deze link werkt niet meer. Vraag een nieuwe aan.',
    tooManyRequests: 'Te veel pogingen. Probeer het later opnieuw.',
};
