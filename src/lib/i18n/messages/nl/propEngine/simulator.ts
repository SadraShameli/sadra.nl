import { type propEngineSimulatorMessages } from '~/lib/i18n/messages/en/propEngine/simulator';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineSimulatorMessages: Translated<
    typeof propEngineSimulatorMessages
> = {
    liveTransfer: {
        concludingPayout:
            'De payout die een account beëindigt is bij deze overgangskans ook een mogelijk overgangsmoment; dat is een modelkeuze, geen regel van de firm.',
        continuation: {
            modeled:
                'Na een overgang loopt het account door via het gemodelleerde liveplan; alleen de terugkerende opnames daarvan tellen mee in netto en netto per maand, terwijl een overgangstegoed, teruggegeven kapitaal en een liquidatiepayout apart staan en niet meetellen.',
            'modeled-approximate':
                'Na een overgang loopt het account door via het gemodelleerde liveplan, een benadering van de livevoorwaarden van de firm (een deel van de livestand is aangenomen); alleen de terugkerende opnames daarvan tellen mee in netto en netto per maand, terwijl een overgangstegoed, teruggegeven kapitaal en een liquidatiepayout apart staan en niet meetellen.',
            'not-modeled':
                'Hier is geen geverifieerd liveplan gemodelleerd (of er zijn geen instrument en stoppunten ingesteld), dus na een overgang is de rest van het account gewaardeerd op $\u{A0}0.',
        },
        hazard: 'Live-overgang: {hazard}% per betaalde payout (jouw aanname, geen regel van de firm).',
        note: {
            'alpha-prime-not-modeled':
                "Deze tool modelleert voor het liveplan het pad van het Alpha Futures Live Program en niet het pad van het Alpha Prime Program. Hij modelleert ook niet de Scaling Daily Loss Limit (30% van het account) die de firm voor beide liveprogramma's vermeldt.",
            'apex-user-paste-only':
                'De livevoorwaarden van Apex die deze tool modelleert berusten op een geplakte kopie van de pagina van de firm en zijn niet opnieuw live opgehaald.',
            'fundednext-flex-trigger-conflict':
                'Deze tool markeert de live-triggers van FundedNext Flex als tegenstrijdig, dus het liveplan is niet geverifieerd.',
            'fundednext-two-quote-inference':
                'Deze tool markeert het liveplan van FundedNext als afgeleid uit twee losse citaten van de firm, niet uit één vermelde regel.',
            'lucid-daily-transition-payout-is-past-cash':
                'Deze tool behandelt het overgangstegoed van Lucid Daily als winst die het gesimuleerde account al heeft verdiend, niet als inkomen dat het live account nog gaat maken. Hij betaalt het tegoed uit na de verdeling 90/10, wat de eigen lezing van deze tool is: de livepagina van de firm vermeldt er geen verdeling voor, en de artikelen Lucid Daily Payouts en Funded Account vermelden 90/10, voor payouts van funded accounts. De firm zegt dat het tegoed pas kan worden uitbetaald na KYC bij de brokerpartner en goedkeuring van het subaccount.',
            'mffu-rapid-eod-live-contract-limit-disputed':
                'Deze tool markeert de live-contractlimiet van MFFU Rapid EOD als betwist tussen bronnen van de firm, dus de live-contractlimiet die hij modelleert kan onjuist zijn.',
            'topstep-lfa-eligible-jurisdiction-assumed':
                'Deze tool neemt aan dat je in jouw rechtsgebied in aanmerking komt voor het TopStep Live Funded Account.',
            'tpt-development-only-on-placement':
                'Deze tool modelleert een standaard TPT PRO+ live account en niet het PRO+ Development-account waarin de firm een trader kan plaatsen.',
        },
        requestNowTrials:
            'De overgangskans van de aangevraagde payout zelf is berekend uit {liveTrials} runs, minder dan de {trials} achter de rest van dit cijfer, dus dat deel heeft een grotere foutmarge.',
        sentLive: '{share} van de runs gaat live binnen de funded horizon.',
        unfollowedSettings:
            'Het livevervolg negeert je funded dagstop en rung-sizing: het handelt het liveplan op zijn eigen sizing.',
    },
};
