import { type propEngineEconomicsMessages } from '~/lib/i18n/messages/en/propEngine/economics';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineEconomicsMessages: Translated<
    typeof propEngineEconomicsMessages
> = {
    attemptEv: {
        formula:
            'geslaagd {pass} × funded waarde {fundedValue} − kosten per poging {attemptCost} = {result}',
        formulaWithLiveTransfer:
            'geslaagd {pass} × funded waarde {fundedValue} + cash uit live-overgang per poging {liveTransferCash} − kosten per poging {attemptCost} = {result}',
        fundedValueToCost: 'funded waarde / kosten per poging; netto {ratio}',
    },
    disclosure: {
        'deterministic-illustration':
            'geen voorspelling: alle payouts binnen de cyclus, vaste factor, geen limieten, geen variantie',
        'discrete-sawtooth':
            'de verlieskans loopt als een zaagtand over het aantal pogingen; het minimum geldt voor elk aantal vanaf daar tot de limiet',
        'kelly-not-prop-sizing':
            'groei-optimum voor een onvervangbare bankroll; niet de sizingregel voor prop-evals of funded',
        'near-fresh-eval-approximation':
            'benadering, geldig dicht bij een verse eval',
        'no-payout-ignores-payout-size':
            'P(geen payout uit N pogingen); houdt geen rekening met de payoutgrootte',
        'one-payout-per-paying-account': 'één payout per uitbetalend account',
        'one-value-per-paying-attempt':
            'één waarde per uitbetalende poging; alleen ter controle',
        'random-walk-approximation':
            'random-walk-benadering met een vaste drawdown-ondergrens op het startsaldo min de drawdown, dus een trailing of end-of-day drawdown is niet gemodelleerd en de waarde is daarvoor optimistisch; ze gebruikt een vast risico per trade zonder eval-ladder, commissies of afronding op contracten, en een trade met minder dan één risico aan cushion over wint nog steeds de volledige reward, terwijl de simulatie die trade standaard beperkt tot de resterende cushion, dus de waarde is ook optimistisch als de drawdown geen heel veelvoud van het risico is of de reward:risk geen heel getal is; ze negeert de consistency-regel, daily loss limit, daily profit cap, dagstopregel, trades per dag en contractlimieten; het gesimuleerde slagingspercentage en de trades per geslaagde eval blijven leidend',
        'rebuy-lag-not-priced':
            'de wachttijd voordat een opnieuw gekochte eval start is niet meegerekend',
    },
    edgePlausibility: {
        becomes: '{compounded}, dus {start} wordt {end}',
        compounded:
            'bij {trades} trades per dag over {days} handelsdagen loopt dat op tot {multiple}x',
        compoundedMoreThan:
            'bij {trades} trades per dag over {days} handelsdagen loopt dat op tot meer dan {multiple}x',
        compoundedTooLarge:
            'bij {trades} trades per dag over {days} handelsdagen loopt dat op tot een factor die te groot is om te tonen',
        expectancy:
            '{level}: {expectancy}R per trade bij {winrate}% en 1:{rr} (normaal tot +{typical}R, sterk tot +{strong}R).',
        kelly: 'Volledige Kelly zou een bankroll {growth} per trade laten groeien (informatie, geen sizing; Kelly is geen prop-firm-sizing).',
        kellyWithPace:
            'Volledige Kelly zou een bankroll {growth} per trade laten groeien; {pace} (informatie, geen sizing; Kelly is geen prop-firm-sizing).',
        level: {
            implausible: 'Onaannemelijke edge',
            'no-edge': 'Geen edge',
            strong: 'Sterke edge',
            typical: 'Normale edge',
        },
        secondSource:
            'De eigen cijfers van de trading skill zetten deze edge op {expectancy}.',
    },
    reason: {
        'above-cap':
            'geen enkel aantal pogingen tot de limiet haalt het verliesdoel',
        'invalid-input':
            'een invoer ontbreekt, is negatief of valt buiten het bereik',
        'no-funded-value':
            'het funded account heeft geen positieve verwachte waarde',
        'no-payout-chance': 'de kans op een payout is nul',
        'no-positive-edge': 'het verwachte nettoresultaat is niet positief',
        'threshold-not-set': 'er is geen verliesdoel ingesteld',
        'too-few-attempts': 'te weinig beëindigde pogingen om dit te meten',
        unreachable: 'het doel is met deze invoer niet haalbaar',
        'zero-attempt-cost':
            'de poging kost niets, dus er zijn geen kosten om mee te vergelijken',
    },
    reasonWithLimits: {
        unsupportedRatio:
            'de exacte walk kan alleen een reward:risk weergeven die een breuk is met een noemer van hoogstens {denominator}, wat elke waarde met hoogstens twee decimalen dekt; rond af op één decimaal, zoals 1,3 in plaats van 1,333, wat de walk ook klein genoeg houdt om op te lossen',
        walkGridTooLarge:
            'de reward:risk heeft te veel decimalen, of het doel en de drawdown beslaan te veel stappen van het risico per trade, om de walk exact op te lossen binnen de limieten van {steps} rekenstappen en {cells} opgeslagen waarden; een reward:risk met minder decimalen, zoals 2,4 in plaats van 2,37, maakt de walk kleiner, en het gesimuleerde slagingspercentage blijft leidend',
    },
    ruinFirstFallback: {
        'needs-bankroll':
            'Ruin first heeft een bekende bankroll nodig om de kans te berekenen dat een batch pogingen onder nul eindigt, dus deze tabel sorteert op netto per maand tot je er een instelt',
        'no-attempt':
            'Je bankroll is niet genoeg voor één poging van een plan in deze tabel, dus ruin first viel terug op netto per maand',
        'no-positive-ev':
            'Geen plan in deze tabel heeft een EV per poging boven nul, dus ruin first rangschikt er geen en de rijen blijven op netto per maand staan',
        unpriced:
            'Je bankroll is genoeg voor meer pogingen dan er in een batch gesimuleerd kunnen worden, dus ruin first kon de kans dat een batch onder nul eindigt niet berekenen en viel terug op netto per maand',
    },
};
