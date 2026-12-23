import { type profilePageMessages } from '~/lib/i18n/messages/en/profile/page';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfilePageMessages: Translated<typeof profilePageMessages> =
    {
        dangerZone: 'Gevarenzone',
        failures: {
            email_taken:
                'Dat e-mailadres is al in gebruik bij een ander account.',
            pw_fail: 'Je wachtwoord kan niet worden gewijzigd.',
            pw_wrong: 'Je huidige wachtwoord klopt niet.',
        },
        metaDescription: 'Beheer je account, sessies en tradingplan.',
        profile: 'Profiel',
        section: 'Je profiel',
        sessions: 'Actieve sessies',
        signingOut: 'Uitloggen…',
        signOut: 'Uitloggen',
        signOutFailed: 'Uitloggen is niet gelukt. Probeer het opnieuw.',
        successes: {
            email: 'E-mailadres gewijzigd.',
            name: 'Naam gewijzigd.',
            password: 'Wachtwoord gewijzigd.',
        },
        tabs: {
            account: 'Account',
            lifting: 'Lifting',
            'sensor-hub': 'Sensor Hub',
            trading: 'Trading',
            users: 'Gebruikers',
        },
        unnamed: 'Naamloos',
    };
