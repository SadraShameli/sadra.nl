import { type profileSessionsMessages } from '~/lib/i18n/messages/en/profile/sessions';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileSessionsMessages: Translated<
    typeof profileSessionsMessages
> = {
    activeNoun: 'actieve sessies',
    allRevoked: 'Andere apparaten zijn uitgelogd.',
    current: 'Dit apparaat',
    device: '{browser} op {system}',
    emptyTitle: 'Geen actieve sessies',
    filters: {
        all: 'Alle sessies',
        current: 'Dit apparaat',
        others: 'Andere apparaten',
    },
    hint: 'Elk apparaat dat op je account is ingelogd.',
    ip: 'IP-adres',
    lastRefreshed: 'Laatst actief',
    noun: 'sessies',
    revoke: 'Uitloggen',
    revoked: 'Uitgelogd.',
    revokeDescription: 'Op dat apparaat moet je opnieuw inloggen.',
    revokeFailed:
        'Dat apparaat kon niet worden uitgelogd. Probeer het opnieuw.',
    revokeOthersFailed:
        'De andere apparaten konden niet worden uitgelogd. Probeer het opnieuw.',
    revokeTitle: '{session} uitloggen?',
    search: 'Sessies zoeken',
    session: 'Sessie',
    signOutOthers: 'Andere apparaten uitloggen',
    signOutOthersDescription:
        'Op je andere apparaten moet je opnieuw inloggen.',
    signOutOthersTitle: 'Andere apparaten uitloggen?',
    title: 'Actieve sessies',
    unknownBrowser: 'Browser',
    unknownDevice: 'Onbekend apparaat',
    unknownSystem: 'een onbekend systeem',
};
