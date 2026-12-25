import { type liveMessages } from '~/lib/i18n/messages/en/propToolPages/live';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiveMessages: Translated<typeof liveMessages> = {
    bustProbability: 'Kans om het account te verliezen',
    daysToBust: 'Dagen tot het account verloren is',
    daysToFirstWithdrawal: 'Dagen tot de eerste opname',
    expectedAnnualWithdrawals: 'Opnames per jaar',
    inactivityClosure: 'Gesloten omdat je niet handelde',
    noBust: 'Geen enkel gesimuleerd live account ging verloren.',
    noStage: 'Geen live account bij dit plan',
    note: {
        approximation:
            'Gebaseerd op de algemene liveregels van deze firm, niet op die van precies dit plan.',
        'transition-credit':
            'Geld dat de firm toevoegt als je live gaat, telt niet mee.',
    },
    notModeled: {
        'already-live': 'Dit plan is al een live account.',
        'firm-runs-no-live-program':
            'Deze firm heeft geen live accounts bij dit plan.',
        'live-terms-unpublished':
            'Deze firm publiceert geen regels voor live accounts bij dit plan.',
        'no-stated-live-path': 'Deze firm zegt niet hoe dit plan live gaat.',
        'separate-live-program':
            'Het live account van dit plan heeft een eigen programma, dat hier niet wordt berekend.',
        'size-not-modeled': 'Live accounts worden alleen voor $ 50K berekend.',
        'terminal-stage': 'Na dit plan volgt geen live account.',
    },
    noWithdrawal: 'Geen enkel gesimuleerd live account nam geld op.',
    refusal: {
        cushion:
            'De live-drawdown van dit plan komt nooit vast te staan, dus een live account is niet te berekenen.',
        'payout-request':
            'Vul bij je invoer een payoutbedrag boven $ 0 in, of laat het leeg.',
        sizing: 'Kies een instrument en een stop bij je invoer.',
    },
    title: 'Live account',
    withdrawalsByHorizon: 'Opnames in totaal',
};
