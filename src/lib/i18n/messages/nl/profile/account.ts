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
            'We mailen je een link om te bevestigen. Als je die opent, worden je account en alle bijbehorende gegevens definitief verwijderd. Dit kun je niet ongedaan maken.',
        failed: 'Je account kan niet worden verwijderd.',
        title: 'Account verwijderen',
    },
    displayName: 'Weergavenaam',
    displayNamePlaceholder: 'Je naam',
    email: 'E-mail',
    emailFailed: 'Je e-mailadres kan niet worden gewijzigd.',
    emailPlaceholder: 'jij@voorbeeld.nl',
    nameFailed: 'Je naam kan niet worden opgeslagen.',
    newPassword: 'Nieuw wachtwoord',
    noChanges: 'Er zijn geen wijzigingen om op te slaan.',
    noPassword: 'Je hebt nog geen wachtwoord.',
    password: 'Wachtwoord',
    passwordFailed: 'Je wachtwoord kan niet worden gewijzigd.',
    saved: 'Profiel opgeslagen.',
    setPassword: 'Mail me een link om een wachtwoord in te stellen',
    setPasswordFailed: 'De e-mail kan niet worden verstuurd.',
    setPasswordSent:
        'Kijk in je inbox voor de link om een wachtwoord in te stellen.',
};
