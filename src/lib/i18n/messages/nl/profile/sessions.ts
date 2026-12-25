import { type profileSessionsMessages } from '~/lib/i18n/messages/en/profile/sessions';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileSessionsMessages: Translated<
    typeof profileSessionsMessages
> = {
    activeNoun: 'actieve sessies',
    allRevoked: 'Overal elders uitgelogd.',
    current: 'Huidig',
    device: '{browser} op {system}',
    emptyTitle: 'Geen actieve sessies',
    filters: {
        all: 'Alle sessies',
        current: 'Alleen de huidige',
        others: 'Andere sessies',
    },
    ip: 'IP-adres',
    lastRefreshed: 'Laatst actief',
    noun: 'sessies',
    revoke: 'Uitloggen',
    revoked: 'Uitgelogd.',
    revokeDescription: 'Op dat apparaat moet je opnieuw inloggen.',
    revokeFailed:
        'Dat apparaat kon niet worden uitgelogd. Probeer het opnieuw.',
    revokeTitle: '{session} uitloggen?',
    search: 'Sessies zoeken',
    session: 'Sessie',
    signOutOthers: 'Overal elders uitloggen',
    unknownBrowser: 'Browser',
    unknownDevice: 'Onbekend apparaat',
    unknownSystem: 'een onbekend systeem',
};
