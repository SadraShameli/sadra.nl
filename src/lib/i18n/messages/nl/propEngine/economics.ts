import { type propEngineEconomicsMessages } from '~/lib/i18n/messages/en/propEngine/economics';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineEconomicsMessages: Translated<
    typeof propEngineEconomicsMessages
> = {
    attemptEv: {
        formula:
            '{pass} kans om de eval te halen × {fundedValue} aan payouts − {attemptCost} aan kosten = {result}',
        formulaWithLiveTransfer:
            '{pass} kans om de eval te halen × {fundedValue} aan payouts + {liveTransferCash} uit live − {attemptCost} aan kosten = {result}',
        fundedValueToCost: '{ratio} per $ 1 kosten',
    },
    disclosure: {
        'deterministic-illustration': 'een voorbeeld, geen voorspelling',
        'discrete-sawtooth':
            'het kleinste aantal pogingen dat veilig genoeg is',
        'kelly-not-prop-sizing':
            'Kelly is voor je eigen geld, niet voor prop-accounts',
        'near-fresh-eval-approximation':
            'een schatting, het beste voor een nieuwe eval',
        'no-payout-ignores-payout-size':
            'kijkt niet naar de grootte van payouts',
        'one-payout-per-paying-account': 'één payout per account',
        'one-value-per-paying-attempt': 'alleen om mee te vergelijken',
        'random-walk-approximation':
            'snelle schatting zonder de ladder, de daglimieten en de consistentieregel, met een vaste drawdownlimiet; vertrouw de simulatie meer',
        'rebuy-lag-not-priced': 'de dagen tot een nieuwe eval tellen niet mee',
    },
    edgePlausibility: {
        becomes: '{compounded}, dus {start} zou {end} worden',
        compounded:
            'met {trades, select, 1 {1 trade} other {{trades} trades}} per dag, {days} handelsdagen lang, wordt het {multiple}×',
        compoundedMoreThan:
            'met {trades, select, 1 {1 trade} other {{trades} trades}} per dag, {days} handelsdagen lang, wordt het meer dan {multiple}×',
        compoundedTooLarge:
            'met {trades, select, 1 {1 trade} other {{trades} trades}} per dag, {days} handelsdagen lang, wordt het te groot om te tonen',
        expectancy:
            '{level}: {expectancy}R per trade met een winstpercentage van {winrate}% en {rr}:1 (normaal is tot +{typical}R, sterk tot +{strong}R).',
        kelly: 'Kelly zou je eigen geld {growth} per trade laten groeien.',
        kellyWithPace:
            'Kelly zou je eigen geld {growth} per trade laten groeien; {pace}.',
        level: {
            implausible: 'Te mooi om waar te zijn',
            'no-edge': 'Je verliest geld',
            strong: 'Sterk',
            typical: 'Normaal',
        },
        secondSource: 'Met de standaardregels zou het {expectancy} zijn.',
    },
    reason: {
        'above-cap':
            'geen enkel aantal pogingen houdt de kans op verlies laag genoeg',
        'invalid-input': 'een cijfer ontbreekt of is niet mogelijk',
        'no-funded-value': 'een funded account levert niets op',
        'no-payout-chance': 'er is geen kans op een payout',
        'no-positive-edge': 'je verliest gemiddeld geld',
        'threshold-not-set':
            'je hebt niet ingevuld welke kans op verlies je accepteert',
        'too-few-attempts': 'er zijn te weinig pogingen beëindigd',
        unreachable: 'dit kan niet met deze invoer',
        'zero-attempt-cost': 'de poging kost niets',
    },
    reasonWithLimits: {
        unsupportedRatio:
            'gebruik een opbrengst/risico met één decimaal, zoals 1,3 in plaats van 1,333',
        walkGridTooLarge:
            'dit duurt te lang om te berekenen; gebruik een opbrengst/risico met minder decimalen, zoals 2,4 in plaats van 2,37',
    },
    ruinFirstFallback: {
        'needs-bankroll':
            'Vul je bankroll in om “Eerst overleven” te gebruiken. Tot dan is de tabel gesorteerd op netto per maand.',
        'no-attempt':
            'Je bankroll is te klein voor één poging, dus de tabel is gesorteerd op netto per maand.',
        'no-positive-ev':
            'Geen enkel plan levert hier per poging geld op, dus ze staan op volgorde van netto per maand.',
        unpriced:
            'Je bankroll koopt te veel pogingen om te berekenen, dus de tabel is gesorteerd op netto per maand.',
    },
};
