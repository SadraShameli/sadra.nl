import { type liveMessages } from '~/lib/i18n/messages/en/propToolPages/live';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiveMessages: Translated<typeof liveMessages> = {
    basis: 'Uit {trials} simulaties van één jaar ({days} handelsdagen). ± is de marge van de simulatie.',
    bustProbability: 'Kans om het account te verliezen',
    chooseInstrument: 'Kies een instrument',
    daysToBust: 'Als het verloren gaat, na',
    daysToFirstWithdrawal: 'Dagen tot de eerste opname',
    expectedAnnualWithdrawals: 'Opnames per jaar, gemiddeld',
    inactivityClosure: 'Gesloten omdat je niet handelde',
    info: 'Gebruikt je winstpercentage, opbrengst/risico en trades per dag. Het risico per trade volgt de buffer van het live account, afgerond op hele contracten, en niet het risico in je invoer. De echte waarde ligt ongeveer twee van de drie keer binnen ±, en bijna altijd binnen het dubbele daarvan.',
    instrument: 'Instrument',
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
        instrument: 'Kies een instrument.',
        'payout-request':
            'Vul bij je invoer een payoutbedrag boven $ 0 in, of laat het leeg.',
        sizing: 'Kies eerst een instrument en een stop.',
        stop: 'Vul nog een stop in.',
    },
    title: 'Wat je kunt verwachten',
    withdrawalsByHorizon: 'Opnames in dit jaar, midden',
};
