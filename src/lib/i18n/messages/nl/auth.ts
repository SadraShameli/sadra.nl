import { type authMessages } from '~/lib/i18n/messages/en/auth';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAuthMessages: Translated<typeof authMessages> = {
    authError: {
        accessDenied: 'Toegang geweigerd.',
        accountGone: 'Dit account bestaat niet meer.',
        callbackFailed:
            'Inloggen via die provider is mislukt. Probeer het opnieuw.',
        cancelled: 'Je hebt het inloggen via die provider geannuleerd.',
        configuration:
            'Inloggen is niet goed ingesteld. Neem contact met ons op.',
        emailNotSent: 'De inlogmail kon niet worden verstuurd.',
        emailNotSentRetry:
            'De inlogmail kon niet worden verstuurd. Probeer het opnieuw.',
        emailNotShared:
            'Die provider heeft geen e-mailadres gedeeld. Log op een andere manier in.',
        emailNotVerified:
            'Dat e-mailadres is nog niet bevestigd. Bevestig het eerst en log daarna in.',
        expiredLink: {
            'account-deletion':
                'Deze link om je account te verwijderen is verlopen of al gebruikt. Vraag een nieuwe aan.',
            'email-change':
                'Deze link om je e-mailadres te wijzigen is verlopen of al gebruikt. Vraag een nieuwe aan.',
            'password-reset':
                'Deze resetlink is verlopen of al gebruikt. Vraag een nieuwe aan.',
            'sign-in':
                'Deze inloglink is verlopen of al gebruikt. Vraag een nieuwe aan.',
            verification:
                'Deze bevestigingslink is verlopen of al gebruikt. Vraag een nieuwe aan.',
        },
        fallback: 'Er ging iets mis. Probeer het opnieuw.',
        interrupted:
            'Het inloggen duurde te lang of werd onderbroken. Begin opnieuw.',
        invalidCredentials: 'Ongeldig e-mailadres of wachtwoord.',
        notLinked:
            'Dit e-mailadres wordt al gebruikt met een andere inlogmethode.',
        otherAccount:
            'Deze link hoort bij een ander account. Log in met dat account en open de link daarna opnieuw.',
        providerNotStarted:
            'Inloggen via die provider kon niet worden gestart.',
        rateLimited:
            'Te veel verzoeken. Wacht een paar minuten en probeer het opnieuw.',
        signInFailed: 'We konden je niet inloggen. Probeer het opnieuw.',
        signInFirst:
            'Log eerst in en open daarna de link in de e-mail opnieuw.',
        signInRequired: 'Log in om door te gaan.',
        signupDisabled: 'Op deze manier kun je geen nieuw account aanmaken.',
        title: 'Probleem met inloggen',
        unknown:
            'Het inloggen is niet gelukt. Ga terug en probeer het opnieuw.',
    },
    backToSignIn: 'Terug naar inloggen',
    code: {
        checkFailed:
            'We konden die code niet controleren. Probeer het opnieuw.',
        label: 'Code van {digits, number} cijfers',
        lead: 'We hebben je een code van {digits, number} cijfers gemaild.',
        otherEmail: 'Ander e-mailadres gebruiken',
        rejected:
            'Die code klopt niet of is niet meer geldig. Controleer de code of verstuur een nieuwe.',
        submit: 'Doorgaan',
        submitting: 'Controleren…',
        title: 'Vul de code in',
    },
    countdown: 'Link verloopt over {time}',
    emailLink: {
        lead: 'We mailen je een link waarmee je inlogt. De link werkt {lifetime}.',
        submit: 'Mail me een inloglink',
        title: 'Inloggen via e-mail',
        usePassword: 'Liever een wachtwoord gebruiken',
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
        intro: 'Vul je e-mailadres in, dan sturen we je een resetlink.',
        sent: 'Als er een account met dat e-mailadres bestaat, is er een resetlink verstuurd.',
        submit: 'Resetlink versturen',
        title: 'Wachtwoord vergeten',
    },
    headings: {
        authError: { before: 'Probleem met', emphasis: 'inloggen.' },
        checkEmail: { before: 'Bekijk je', emphasis: 'e-mail.' },
        code: { before: 'Vul de code', emphasis: 'in.' },
        emailLink: { before: 'Inloggen via', emphasis: 'e-mail.' },
        forgotPassword: { before: 'Wachtwoord', emphasis: 'vergeten?' },
        linkExpired: { before: 'Link', emphasis: 'verlopen.' },
        login: { before: 'Log', emphasis: 'in.' },
        resetPassword: { before: 'Nieuw wachtwoord', emphasis: 'instellen.' },
        signup: { before: 'Account', emphasis: 'aanmaken.' },
    },
    login: {
        created: 'Account aangemaakt. Log in om door te gaan.',
        failed: 'Ongeldig e-mailadres of wachtwoord.',
        forgotPassword: 'Wachtwoord vergeten?',
        noAccount: 'Geen account? <link>Registreren</link>',
        passwordReset:
            'Wachtwoord opnieuw ingesteld. Log in met je nieuwe wachtwoord.',
        submit: 'Inloggen',
        submitting: 'Inloggen…',
        title: 'Inloggen',
    },
    oauth: {
        continueWith: '<prefix>Doorgaan met </prefix>{provider}',
        failed: 'Inloggen kon niet worden gestart. Probeer het opnieuw.',
        or: 'of',
        redirecting: 'Doorsturen…',
    },
    passwordRules: {
        digit: 'Een cijfer',
        length: '{min, number} tekens',
        lowercase: 'Een kleine letter',
        met: '(voldaan)',
        notMet: '(niet voldaan)',
        title: 'Wachtwoordregels',
        uppercase: 'Een hoofdletter',
    },
    requestNewLink: 'Nieuwe link aanvragen',
    resetPassword: {
        expiredTitle: 'Link verlopen',
        failed: 'Het wachtwoord kon niet opnieuw worden ingesteld.',
        openFromEmail:
            'Open deze pagina met de link in je e-mail om een nieuw wachtwoord in te stellen. Werkt die link niet meer, vraag dan een nieuwe aan.',
        submit: 'Wachtwoord opnieuw instellen',
        submitting: 'Opnieuw instellen…',
        title: 'Nieuw wachtwoord instellen',
    },
    sendLink: {
        again: 'Opnieuw versturen',
        announcement: 'De e-mail is opnieuw verstuurd.',
        failed: 'De link kon niet worden verstuurd.',
        sending: 'Versturen…',
        sendingLink: 'Link versturen…',
        sentAgain: 'Opnieuw verstuurd',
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
    unverified: {
        message: 'Je e-mailadres is nog niet bevestigd.',
        send: 'Nieuwe bevestigingslink versturen',
    },
    verifyRequest: {
        lead: {
            expired:
                'Deze link is verlopen. Verstuur hem opnieuw om een nieuwe te krijgen.',
            request: {
                'sign-in':
                    'Vul je e-mailadres in, dan sturen we je een nieuwe inloglink.',
                verification:
                    'Vul je e-mailadres in, dan sturen we je een nieuwe bevestigingslink.',
            },
            sent: 'We hebben je een link gestuurd. Open die om door te gaan.',
            sentLink: {
                'sign-in':
                    'We hebben je een inloglink gestuurd. Open die om door te gaan.',
                verification:
                    'We hebben je een bevestigingslink gestuurd. Open die om door te gaan.',
            },
        },
        retry: 'Niets ontvangen? Kijk in je spammap of <link>vul een code in</link>',
        submit: 'Nieuwe link versturen',
        title: 'Bekijk je e-mail',
    },
};
