import { type profileAccountMessages } from '~/lib/i18n/messages/en/profile/account';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileAccountMessages: Translated<
    typeof profileAccountMessages
> = {
    addEmailFirst:
        'Voeg een e-mailadres toe voordat je een wachtwoord instelt.',
    approvalSent:
        'Er is een goedkeuringslink naar je huidige adres gestuurd. Keur de wijziging daar goed en bevestig daarna het nieuwe adres.',
    confirmPassword: 'Nieuw wachtwoord bevestigen',
    currentPassword: 'Huidig wachtwoord',
    deletion: {
        description: 'Verwijder je account en al je gegevens definitief.',
        dialogDescription:
            'Je krijgt een link per mail om te bevestigen. Als je die opent, worden je account en al je gegevens definitief verwijderd.',
        dialogTitle: 'Je account verwijderen?',
        failed: 'Je account kon niet worden verwijderd.',
        sendLink: 'Bevestigingsmail versturen',
        title: 'Account verwijderen',
    },
    displayName: 'Weergavenaam',
    displayNamePlaceholder: 'Je naam',
    email: 'E-mail',
    emailFailed: 'Je e-mailadres kon niet worden gewijzigd.',
    emailHint:
        'Wijzig je je e-mailadres, dan krijg je eerst een mail op je huidige adres om dat te bevestigen.',
    emailPlaceholder: 'jij@voorbeeld.nl',
    emailUnchanged: 'Dit is al je e-mailadres.',
    failures: {
        email_taken: 'Dat e-mailadres is al in gebruik bij een ander account.',
        pw_fail: 'Je wachtwoord kon niet worden gewijzigd.',
        pw_wrong: 'Je huidige wachtwoord klopt niet.',
    },
    nameFailed: 'Je naam kon niet worden opgeslagen.',
    newPassword: 'Nieuw wachtwoord',
    noChanges: 'Er zijn geen wijzigingen om op te slaan.',
    noPassword: 'Je hebt nog geen wachtwoord.',
    partlySaved:
        'Je {parts} {count, plural, one {is} other {zijn}} opgeslagen.',
    parts: { email: 'e-mailadres', name: 'naam', password: 'wachtwoord' },
    password: 'Wachtwoord',
    passwordFailed: 'Je wachtwoord kon niet worden gewijzigd.',
    passwordHint:
        'Als je het wijzigt, word je op je andere apparaten uitgelogd.',
    profile: 'Profiel',
    saved: 'Profiel opgeslagen.',
    setPassword: 'Mail me een link om een wachtwoord in te stellen',
    setPasswordFailed: 'De e-mail kon niet worden verstuurd.',
    setPasswordSent:
        'Kijk in je inbox voor de link om een wachtwoord in te stellen.',
    successes: {
        email: 'E-mailadres gewijzigd.',
        name: 'Naam gewijzigd.',
        password: 'Wachtwoord gewijzigd.',
    },
};
