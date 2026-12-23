import { type profileSessionsMessages } from '~/lib/i18n/messages/en/profile/sessions';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileSessionsMessages: Translated<
    typeof profileSessionsMessages
> = {
    allRevoked: 'Alle andere sessies zijn uitgelogd.',
    current: 'Huidig',
    device: '{browser} op {system}',
    emptyTitle: 'Geen actieve sessies',
    filters: {
        all: 'Alle sessies',
        current: 'Alleen de huidige',
        others: 'Andere sessies',
    },
    ip: 'IP',
    lastRefreshed: 'Laatst vernieuwd',
    loadFailed: 'De actieve sessies kunnen niet worden geladen.',
    noun: 'sessies',
    retry: 'Opnieuw proberen',
    revoke: 'Intrekken',
    revoked: 'Sessie ingetrokken.',
    revokeDescription: 'Dat apparaat wordt uitgelogd en moet opnieuw inloggen.',
    revokeFailed:
        'Intrekken is niet gelukt. Controleer je sessies en probeer het opnieuw.',
    revokeTitle: '{session} intrekken?',
    search: 'Sessies zoeken…',
    session: 'Sessie',
    signOutOthers: 'Overal elders uitloggen',
    unknownBrowser: 'Browser',
    unknownDevice: 'Onbekend apparaat',
    unknownSystem: 'onbekend besturingssysteem',
};
