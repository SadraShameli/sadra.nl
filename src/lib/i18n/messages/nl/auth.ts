import { type authMessages } from '~/lib/i18n/messages/en/auth';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAuthMessages: Translated<typeof authMessages> = {
    authError: {
        accessDenied: 'Toegang geweigerd.',
        back: 'Terug naar inloggen',
        callbackFailed: 'Inloggen mislukt bij de terugkeer van de provider.',
        configuration:
            'De authenticatie is verkeerd ingesteld. Neem contact op met support.',
        emailNotSent: 'De inlogmail kon niet worden verstuurd.',
        emailNotSentRetry:
            'De inlogmail kon niet worden verstuurd. Probeer het opnieuw.',
        expiredLink:
            'Deze inloglink is verlopen of al gebruikt. Vraag een nieuwe aan.',
        fallback: 'Er ging iets mis. Probeer het opnieuw.',
        invalidCredentials: 'Ongeldig e-mailadres of wachtwoord.',
        notLinked:
            'Dit e-mailadres wordt al gebruikt met een andere inlogmethode.',
        providerNotStarted:
            'Inloggen via die provider kon niet worden gestart.',
        rateLimited:
            'Te veel verzoeken. Wacht een paar minuten en probeer het opnieuw.',
        signInFailed: 'We konden je niet inloggen. Probeer het opnieuw.',
        signInRequired: 'Log in om door te gaan.',
        title: 'Probleem met inloggen',
    },
    errorSection: 'Deze pagina',
    fields: {
        confirmPassword: 'Wachtwoord bevestigen',
        email: 'E-mail',
        emailPlaceholder: 'jij@voorbeeld.nl',
        name: 'Naam',
        namePlaceholder: 'Je naam',
        newPassword: 'Nieuw wachtwoord',
        password: 'Wachtwoord',
    },
    forgotPassword: {
        back: 'Terug naar inloggen',
        intro: 'Vul je e-mailadres in, dan sturen we je een resetlink.',
        sent: 'Als er een account met dat e-mailadres bestaat, is er een resetlink verstuurd.',
        submit: 'Resetlink versturen',
        submitting: 'Versturen…',
        title: 'Wachtwoord vergeten',
    },
    login: {
        created: 'Account aangemaakt. Log in om door te gaan.',
        emailLink: 'E-maillink',
        failed: 'Ongeldig e-mailadres of wachtwoord.',
        forgotPassword: 'Wachtwoord vergeten?',
        noAccount: 'Geen account? <link>Maak er een aan</link>',
        password: 'Wachtwoord',
        passwordReset:
            'Wachtwoord opnieuw ingesteld. Log in met je nieuwe wachtwoord.',
        submit: 'Inloggen',
        submitting: 'Inloggen…',
        title: 'Inloggen',
    },
    magicLink: {
        failed: 'De link kon niet worden verstuurd.',
        submit: 'Mail me een inloglink',
        submitting: 'Link versturen…',
    },
    oauth: {
        failed: 'Inloggen kon niet worden gestart. Probeer het opnieuw.',
        github: 'Doorgaan met GitHub',
        google: 'Doorgaan met Google',
        or: 'of',
        redirecting: 'Doorsturen…',
    },
    resetPassword: {
        expired:
            'Deze resetlink is verlopen of al gebruikt. Vraag een nieuwe aan.',
        failed: 'Token verlopen of ongeldig.',
        requestNew: 'Nieuwe link aanvragen',
        submit: 'Wachtwoord opnieuw instellen',
        submitting: 'Opnieuw instellen…',
        title: 'Nieuw wachtwoord instellen',
    },
    signup: {
        failed: 'Het account kon niet worden aangemaakt.',
        fallback: 'Er ging iets mis.',
        haveAccount: 'Heb je al een account? <link>Inloggen</link>',
        submit: 'Account aanmaken',
        submitting: 'Account aanmaken…',
        taken: 'Er bestaat al een account met dat e-mailadres.',
        title: 'Account aanmaken',
    },
    verifyRequest: {
        retry: 'Geen e-mail ontvangen? Kijk in je spammap en <link>probeer het opnieuw</link>.',
        sent: 'We hebben je een link gestuurd. Klik erop om door te gaan.',
        title: 'Bekijk je e-mail',
    },
};
