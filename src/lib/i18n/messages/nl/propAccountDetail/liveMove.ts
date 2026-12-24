import { type accountDetailLiveMoveMessages } from '~/lib/i18n/messages/en/propAccountDetail/liveMove';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailLiveMoveMessages: Translated<
    typeof accountDetailLiveMoveMessages
> = {
    approximation: {
        'reserve-and-lfa-progress-defaulted':
            'Het reservesaldo en de voortgang in de live-opschaling zijn niet opgeslagen, dus er zijn standaardwaarden gebruikt. Dit is een benadering.',
        unverified:
            'Dit livemodel is een benadering op firmniveau, niet geverifieerd voor precies dit plan.',
    },
    credit: {
        buffer: 'Payoutbuffer: {buffer}. Saldo daarboven: {above}.',
        cap: 'Het tegoed is beperkt tot {cap}, één vast bedrag voor al je Lucid Daily-accounts samen, dus dit account alleen kan er niet boven komen.',
        gross: 'Tegoed voor de winstverdeling: {amount}.',
        headline: 'Overgangstegoed: {amount} na de winstverdeling.',
    },
    exclusivity: {
        flag: '{account}: gemarkeerd, omdat het geverifieerde beleid van de firm de andere accounts in de wacht zet zolang je live bent; leg dat zelf vast, live gaan verandert dat niet',
        household:
            'De regels van de firm gelden ook voor accounts van anderen in je huishouden; die worden hier niet bijgehouden en niet gewijzigd.',
        none: '{account}: ongewijzigd',
        suspend:
            '{account}: opgeschort, omdat de andere accounts volgens het geverifieerde beleid van de firm buiten spel staan zolang je live bent',
        titleChanges:
            '{account} gaat live en dat wijzigt {count, plural, one {{count, number} ander account} other {{count, number} andere accounts}}',
        titleRules: 'Wat de regels van de firm zeggen als {account} live gaat',
        unreadable:
            '{count, plural, one {{count, number} account bij deze firm heeft een plan dat niet kan worden gelezen, dus het staat hier niet bij en houdt zijn status.} other {{count, number} accounts bij deze firm hebben een plan dat niet kan worden gelezen, dus ze staan hier niet bij en houden hun status.}}',
    },
    notModeled: {
        'already-live':
            'Dit account is al live, dus er is geen overgang meer om te bekijken.',
        'firm-runs-no-live-program':
            'Deze firm heeft geen liveprogramma, dus er is geen overgang om te bekijken.',
        'live-terms-unpublished':
            'De firm heeft de livevoorwaarden niet gepubliceerd, dus de overgang is niet gemodelleerd.',
        'no-funded-state':
            'Het overgangstegoed vraagt een funded account met een vastgelegde snapshot van het saldo, dus het is nog niet te bekijken.',
        'no-payout-buffer':
            'Het plan heeft geen payoutbuffer, dus er is geen winst daarboven om als tegoed te krijgen.',
        'no-stated-live-path':
            'De firm vermeldt voor dit plan geen weg naar live, dus de overgang is niet gemodelleerd.',
        'no-transition-model':
            'Voor dit plan is geen bedrag voor de overgang naar live gemodelleerd, dus er is niets te bekijken.',
        'separate-live-program':
            'De firm heeft voor dit plan een apart liveprogramma, dat niet is gemodelleerd.',
        'size-not-modeled':
            'De livevoorwaarden zijn alleen gemodelleerd voor de grootte van $\u{A0}50K, dus er is geen overgang om te bekijken.',
        'terminal-stage':
            'Dit plan is de laatste fase en heeft geen overgang naar live om te bekijken.',
    },
    start: {
        always: 'Bij deze accountgrootte is de livestart altijd {amount}, wat je reservesaldo ook is, dus het reservesaldo verandert dat niet.',
        headline:
            'Het live account zou beginnen met {amount} om mee te traden.',
        range: 'Tussen {lowest} en {highest}, afhankelijk van het reservesaldo dat meegaat naar het live account.',
    },
    topstepJurisdiction:
        'Gaat ervan uit dat je in jouw rechtsgebied in aanmerking komt voor het TopStep Live Funded Account.',
};
