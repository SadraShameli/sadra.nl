import { type accountDetailLiveMoveMessages } from '~/lib/i18n/messages/en/propAccountDetail/liveMove';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailLiveMoveMessages: Translated<
    typeof accountDetailLiveMoveMessages
> = {
    approximation: {
        'reserve-and-lfa-progress-defaulted':
            'Een schatting, omdat je reservesaldo hier niet bekend is.',
        unverified:
            'Gebaseerd op de algemene liveregels van deze firm, niet op die van precies dit plan.',
    },
    credit: {
        buffer: 'Vereiste buffer: {buffer}. Saldo daarboven: {above}.',
        cap: 'Hoogstens {cap} voor al je Lucid Daily-accounts samen.',
        gross: 'Voor de winstverdeling: {amount}.',
        headline: 'Je ontvangt {amount} als je live gaat.',
    },
    exclusivity: {
        flag: '{account}: de firm zet dit account in de wacht. Leg dat zelf vast.',
        household:
            'De firm doet hetzelfde met accounts van anderen in je huis.',
        none: '{account}: blijft gelijk',
        suspend: '{account}: opgeschort zolang je live bent',
        titleChanges:
            '{account} gaat live en dat wijzigt {count, plural, one {{count, number} ander account} other {{count, number} andere accounts}}',
        titleRules: 'Wat er gebeurt als {account} live gaat',
        unreadable:
            '{count, plural, one {{count, number} account bij deze firm is niet te lezen, dus daar verandert niets.} other {{count, number} accounts bij deze firm zijn niet te lezen, dus daar verandert niets.}}',
    },
    notModeled: {
        'already-live': 'Dit account is al live.',
        'firm-runs-no-live-program': 'Deze firm heeft geen live accounts.',
        'live-terms-unpublished':
            'De firm publiceert geen regels voor live accounts.',
        'no-funded-state': 'Vul eerst een saldo in voor dit funded account.',
        'no-payout-buffer': 'Je ontvangt niets extra als dit plan live gaat.',
        'no-stated-live-path': 'De firm zegt niet hoe dit plan live gaat.',
        'no-transition-model':
            'Het is niet bekend wat je ontvangt als dit plan live gaat.',
        'separate-live-program':
            'Het live account van dit plan heeft een eigen programma, dat hier niet wordt berekend.',
        'size-not-modeled': 'Live accounts worden alleen voor $ 50K berekend.',
        'terminal-stage': 'Na dit plan volgt geen live account.',
    },
    start: {
        always: 'Met deze grootte begint een live account altijd met {amount}.',
        headline: 'Het live account zou beginnen met {amount}.',
        range: 'Tussen {lowest} en {highest}, afhankelijk van je reservesaldo.',
    },
    topstepJurisdiction:
        'Alleen als Topstep live accounts aanbiedt in jouw land.',
};
