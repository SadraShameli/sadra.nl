import { type authErrorMessages } from '~/lib/i18n/messages/en/errors/auth';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAuthErrorMessages: Translated<typeof authErrorMessages> = {
    codeIncomplete: 'Vul alle {digits, number} cijfers in',
    codes: {
        ACCOUNT_NOT_FOUND: 'Account niet gevonden',
        BANNED_USER:
            'Je account is geblokkeerd. Neem contact op als je denkt dat dit niet klopt.',
        CREDENTIAL_ACCOUNT_NOT_FOUND: 'Dit account heeft geen wachtwoord',
        EMAIL_CAN_NOT_BE_UPDATED:
            'Dit e-mailadres kan niet worden gebruikt. Probeer een ander.',
        EMAIL_NOT_VERIFIED: 'E-mailadres niet bevestigd',
        INVALID_EMAIL: 'Vul een geldig e-mailadres in',
        INVALID_EMAIL_OR_PASSWORD: 'Ongeldig e-mailadres of wachtwoord',
        INVALID_PASSWORD: 'Ongeldig wachtwoord',
        INVALID_TOKEN: 'Deze link werkt niet meer. Vraag een nieuwe aan.',
        PASSWORD_TOO_LONG: 'Wachtwoord te lang',
        PASSWORD_TOO_SHORT: 'Wachtwoord te kort',
        ROOT_USER_PROTECTED:
            'Alleen een rootgebruiker kan een rootgebruiker beheren of de rootrol toekennen',
        SERVER_UNREACHABLE:
            'De server is niet bereikbaar. Probeer het opnieuw.',
        SESSION_EXPIRED: 'Sessie verlopen. Log opnieuw in om dit te doen.',
        SESSION_NOT_FRESH: 'Je bent te lang geleden ingelogd. Log opnieuw in.',
        TOKEN_EXPIRED: 'Deze link is verlopen. Vraag een nieuwe aan.',
        TOO_MANY_CODES:
            'Te veel codes geprobeerd. Gebruik de link in de e-mail.',
        USER_ALREADY_EXISTS: 'Deze gebruiker bestaat al.',
        USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
            'Deze gebruiker bestaat al. Gebruik een ander e-mailadres.',
        USER_NOT_FOUND: 'Gebruiker niet gevonden',
        YOU_ARE_NOT_ALLOWED_TO_CHANGE_USERS_ROLE:
            'Je mag de rol van gebruikers niet wijzigen',
        YOU_ARE_NOT_ALLOWED_TO_CREATE_USERS: 'Je mag geen gebruikers aanmaken',
        YOU_ARE_NOT_ALLOWED_TO_DELETE_USERS:
            'Je mag geen gebruikers verwijderen',
        YOU_ARE_NOT_ALLOWED_TO_LIST_USERS:
            'Je mag de lijst met gebruikers niet bekijken',
        YOU_CANNOT_REMOVE_YOURSELF: 'Je kunt jezelf niet verwijderen',
    },
    confirmPasswordRequired: 'Vul het wachtwoord nog een keer in',
    currentPasswordRequired: 'Vul je huidige wachtwoord in',
    passwordDigit: 'Moet een cijfer bevatten',
    passwordLowercase: 'Moet een kleine letter bevatten',
    passwordRequired: 'Vul je wachtwoord in',
    passwordsDiffer: 'Wachtwoorden komen niet overeen',
    passwordTooShort: 'Wachtwoord moet minstens {min, number} tekens hebben',
    passwordUppercase: 'Moet een hoofdletter bevatten',
    passwordWeak:
        'Dit wachtwoord is te makkelijk te raden. Maak het langer of gebruik een paar losse woorden.',
    resetTokenRequired: 'Deze link werkt niet meer. Vraag een nieuwe aan.',
    tooManyRequests: 'Te veel verzoeken. Probeer het later opnieuw.',
};
