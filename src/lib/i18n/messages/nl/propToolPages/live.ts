import { type liveMessages } from '~/lib/i18n/messages/en/propToolPages/live';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiveMessages: Translated<typeof liveMessages> = {
    bustProbability: 'Kans op verlies van het account',
    daysToBust: 'Mediaan van de dagen tot verlies van het account',
    daysToFirstWithdrawal: 'Mediaan van de dagen tot de eerste opname',
    expectedAnnualWithdrawals: 'Verwachte opnames per jaar',
    inactivityClosure: 'Gesloten door inactiviteit',
    noBust: 'Geen enkel gesimuleerd live account ging verloren.',
    noStage: 'Geen livefase gemodelleerd',
    note: {
        approximation:
            'Dit is een benadering van de livefase op firmniveau, niet geverifieerd aan de hand van de voorwaarden van precies dit plan.',
        'transition-credit':
            'Er wordt hier geen eenmalig overgangstegoed aangenomen, omdat dat afhangt van een handelsgeschiedenis die een losse simulatie niet heeft.',
    },
    notModeled: {
        'already-live':
            'Dit plan is zelf al een live account, dus er is geen aparte livefase om te simuleren.',
        'firm-runs-no-live-program':
            'Deze firm heeft geen liveprogramma voor dit plan.',
        'live-terms-unpublished':
            'Deze firm heeft geen voorwaarden voor een live account bij dit plan gepubliceerd.',
        'no-stated-live-path':
            'Dit plan vermeldt geen route naar een live account.',
        'separate-live-program':
            'Het live account van dit plan loopt via een apart programma dat deze tool niet modelleert.',
        'size-not-modeled':
            'Live voorwaarden zijn alleen voor de accountgrootte van $\u{A0}50K gemodelleerd.',
        'terminal-stage':
            'Dit plan is een eindfase, dus er volgt geen live account meer.',
    },
    noWithdrawal: 'Geen enkel gesimuleerd live account nam geld op.',
    refusal: {
        cushion:
            'De live-drawdown van dit plan heeft geen vastzetdrempel om een behouden cushion uit af te leiden, dus live-sizing kan hier niet voor dit plan worden gemodelleerd.',
        'payout-request':
            'De grootte van de payout-aanvraag moet een positief dollarbedrag zijn om een live-opname te bepalen. Zet hem in de invoer boven $\u{A0}0, of laat hem leeg om de standaard uit het regelboek van het account te gebruiken.',
        sizing: 'Live-sizing heeft een instrument en een stopafstand in punten nodig, zodat risico als percentage van de cushion in hele contracten wordt geplaatst. Stel beide in bij de invoer.',
    },
    title: 'Resultaten van de livefase',
    withdrawalsByHorizon: 'Opnames tot het eind van de horizon (mediaan)',
};
