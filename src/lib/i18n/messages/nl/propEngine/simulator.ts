import { type propEngineSimulatorMessages } from '~/lib/i18n/messages/en/propEngine/simulator';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineSimulatorMessages: Translated<
    typeof propEngineSimulatorMessages
> = {
    liveTransfer: {
        concludingPayout:
            'Ook de laatste payout van een account kan het live zetten.',
        continuation: {
            modeled: 'Daarna tellen de gewone live-opnames mee.',
            'modeled-approximate':
                'Daarna tellen de gewone live-opnames mee, als schatting.',
            'not-modeled': 'Daarna telt het account als $ 0.',
        },
        hazard: 'Kans om live te gaan na een payout: {hazard}% (je eigen schatting).',
        note: {
            'alpha-prime-not-modeled':
                'Voor Alpha Futures wordt het gewone liveprogramma gebruikt, niet Alpha Prime.',
            'apex-user-paste-only':
                'De liveregels van Apex komen uit een oudere versie van de site.',
            'fundednext-flex-trigger-conflict':
                'FundedNext is niet duidelijk over wanneer een Flex-account live gaat.',
            'fundednext-two-quote-inference':
                'De liveregels van FundedNext zijn uit twee pagina’s samengesteld.',
            'lucid-daily-transition-payout-is-past-cash':
                'Wat Lucid Daily betaalt als je live gaat, is winst die je al maakte; hier telt 90% ervan mee.',
            'mffu-rapid-eod-live-contract-limit-disputed':
                'De pagina’s van de firm verschillen over de contractlimiet van een live Rapid EOD-account.',
            'topstep-lfa-eligible-jurisdiction-assumed':
                'Alleen als Topstep live accounts aanbiedt in jouw land.',
            'tpt-development-only-on-placement':
                'Het gewone PRO+ live account wordt gebruikt, niet PRO+ Development.',
        },
        requestNowTrials:
            'Dit deel gebruikt {liveTrials} in plaats van {trials} simulaties, dus het is minder precies.',
        sentLive: '{share} van de accounts gaat live.',
        unfollowedSettings:
            'Het live account handelt met een eigen risico, niet met jouw instellingen.',
    },
};
