import { type authMessages } from '~/lib/i18n/messages/en/auth';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAuthMessages: Translated<typeof authMessages> = {
    authError: {
        accessDenied:
            'Dit account mag hier niet inloggen. Probeer een ander account of log op een andere manier in.',
        accountGone:
            'Dit account bestaat niet meer. Je kunt je opnieuw registreren.',
        callbackFailed:
            'Inloggen met Google of GitHub is niet gelukt. Probeer het opnieuw of gebruik je e-mail.',
        cancelled:
            'Je hebt het inloggen met Google of GitHub geannuleerd. Ga terug om het opnieuw te proberen of gebruik je e-mail.',
        configuration:
            'Inloggen werkt nu niet, en dat ligt aan mij. Probeer het later opnieuw.',
        contact: 'Blijft het misgaan? <link>Stuur me een bericht</link>',
        emailNotSent:
            'De inlogmail kon niet worden verstuurd. Probeer het opnieuw.',
        emailNotShared:
            'Google of GitHub heeft je e-mailadres niet gedeeld. Log op een andere manier in.',
        emailNotVerified:
            'Dat e-mailadres is nog niet bevestigd. Bevestig het eerst en log daarna in.',
        expiredLink: {
            'account-deletion':
                'Deze link om je account te verwijderen is verlopen of al gebruikt.',
            'email-change':
                'Deze link om je e-mailadres te wijzigen is verlopen of al gebruikt.',
            'password-reset': 'Deze resetlink is verlopen of al gebruikt.',
            'sign-in': 'Deze inloglink is verlopen of al gebruikt.',
            verification: 'Deze bevestigingslink is verlopen of al gebruikt.',
        },
        expiredTitle: 'Link verlopen',
        fallback: 'Er ging iets mis. Probeer het opnieuw.',
        interrupted:
            'Het inloggen duurde te lang of werd onderbroken. Begin opnieuw.',
        invalidCredentials: 'Ongeldig e-mailadres of wachtwoord.',
        notLinked:
            'Dit e-mailadres wordt al gebruikt met een andere manier van inloggen. Log in zoals je eerder deed, bijvoorbeeld met je wachtwoord.',
        otherAccount:
            'Deze link hoort bij een ander account. Log in met dat account en open de link daarna opnieuw.',
        providerNotStarted:
            'Google of GitHub kon niet worden geopend. Probeer het opnieuw of gebruik je e-mail.',
        rateLimited:
            'Te veel verzoeken. Wacht een paar minuten en probeer het opnieuw.',
        signInFailed: 'Inloggen is niet gelukt. Probeer het opnieuw.',
        signInFirst:
            'Log eerst in en open daarna de link in de e-mail opnieuw.',
        signInRequired: 'Log in om door te gaan.',
        signupDisabled:
            'Op deze manier kun je geen nieuw account maken. Registreer je met je e-mail.',
        title: 'Probleem met inloggen',
        unknown:
            'Het inloggen is niet gelukt. Ga terug en probeer het opnieuw.',
    },
    backToSignIn: 'Terug naar inloggen',
    code: {
        checkFailed:
            'De code kon niet worden gecontroleerd. Probeer het opnieuw.',
        label: 'Code van {digits, number} cijfers',
        lead: 'Vul de code van {digits, number} cijfers in die naar <email></email> is gemaild. De code werkt {lifetime}.',
        otherEmail: 'Ander e-mailadres gebruiken',
        rejected:
            'Die code klopt niet of is niet meer geldig. Controleer de code of verstuur een nieuwe.',
        submit: 'Doorgaan',
        submitting: 'Controleren…',
        title: 'Vul de code in',
    },
    countdown: 'Link verloopt over {time}',
    emailLink: {
        lead: 'De link werkt {lifetime}.',
        submit: 'Mail me een inloglink',
        title: 'Inloggen via e-mail',
        usePassword: 'Liever een wachtwoord gebruiken',
    },
    errorSection: 'Deze pagina',
    expiresIn: 'Verloopt over',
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
        intro: 'Vul je e-mailadres in om een resetlink te krijgen.',
        submit: 'Resetlink versturen',
        title: 'Wachtwoord vergeten',
    },
    headings: {
        authError: { before: 'Probleem met', emphasis: 'inloggen' },
        checkEmail: { before: 'Bekijk je', emphasis: 'e-mail' },
        code: { before: 'Vul de', emphasis: 'code in' },
        emailLink: { before: 'Inloggen via', emphasis: 'e-mail' },
        forgotPassword: { before: 'Wachtwoord', emphasis: 'vergeten?' },
        linkExpired: { before: 'Link', emphasis: 'verlopen' },
        login: { before: '', emphasis: 'Inloggen' },
        newLink: { before: 'Nieuwe', emphasis: 'link' },
        resetPassword: { before: 'Nieuw', emphasis: 'wachtwoord' },
        signup: { before: '', emphasis: 'Registreren' },
    },
    login: {
        backToHome: 'Terug naar de homepage',
        failed: 'Inloggen is niet gelukt. Probeer het opnieuw.',
        forgotPassword: 'Wachtwoord vergeten?',
        freeTools: 'Terug naar de gratis prop-calculator',
        lead: 'Log in om je dashboard te openen.',
        leadToPage: 'Log in om {page} te openen.',
        noAccount: 'Geen account? <link>Registreren</link>',
        passwordReset: 'Je nieuwe wachtwoord is opgeslagen. Log ermee in.',
        submit: 'Inloggen',
        submitting: 'Inloggen…',
        title: 'Inloggen',
    },
    newLink: {
        lead: {
            'sign-in':
                'Vul je e-mailadres in om een nieuwe inloglink te krijgen.',
            verification:
                'Vul je e-mailadres in om een nieuwe bevestigingslink te krijgen.',
        },
        submit: 'Nieuwe link versturen',
    },
    oauth: {
        continueWith: '<prefix>Doorgaan met </prefix>{provider}',
        failed: 'Inloggen kon niet worden gestart. Probeer het opnieuw.',
        or: 'of',
        redirecting: 'Doorsturen…',
    },
    passwordRules: {
        digit: 'Cijfer',
        hardToGuess: 'Lastig te raden',
        length: 'Minstens {min, number} tekens',
        lowercase: 'Kleine letter',
        met: '(voldaan)',
        notMet: '(niet voldaan)',
        title: 'Wachtwoordregels',
        uppercase: 'Hoofdletter',
    },
    requestNewLink: 'Nieuwe link aanvragen',
    resetPassword: {
        expiredTitle: 'Link verlopen',
        failed: 'Het nieuwe wachtwoord kon niet worden opgeslagen. Probeer het opnieuw.',
        submit: 'Nieuw wachtwoord opslaan',
        submitting: 'Opslaan…',
        title: 'Nieuw wachtwoord',
    },
    sendLink: {
        again: 'Opnieuw versturen',
        announcement: 'De e-mail is opnieuw verstuurd.',
        failed: 'De link kon niet worden verstuurd. Probeer het opnieuw.',
        sending: 'Versturen…',
        sendingLink: 'Link versturen…',
        sentAgain: 'Opnieuw verstuurd',
    },
    sentLink: {
        expired: 'De link werkte {lifetime}.',
        lead: {
            'password-reset':
                'Als er een account met dit e-mailadres bestaat, is er een resetlink onderweg. Open die om door te gaan.',
            'sign-in': 'Open de link in je e-mail om door te gaan.',
            verification:
                'Als dit e-mailadres nog bevestigd moet worden, is er een link onderweg. Open die om door te gaan.',
        },
        retry: 'Niets ontvangen? Kijk in je spammap.',
        retryOrCode:
            'Niets ontvangen? Kijk in je spammap of <link>vul een code in</link>',
    },
    signup: {
        failed: 'Je account kon niet worden gemaakt. Probeer het opnieuw.',
        haveAccount: 'Heb je al een account? <link>Inloggen</link>',
        submit: 'Registreren',
        submitting: 'Registreren…',
        terms: 'Lees de <terms>gebruiksvoorwaarden</terms> en het <privacy>privacybeleid</privacy>.',
        title: 'Registreren',
    },
    unverified: {
        message: 'Je e-mailadres is nog niet bevestigd.',
        send: 'Nieuwe bevestigingslink versturen',
    },
    verifyRequest: { title: 'Bekijk je e-mail' },
};
