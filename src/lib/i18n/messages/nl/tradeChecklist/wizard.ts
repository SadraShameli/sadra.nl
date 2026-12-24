import { type tradeChecklistWizardMessages } from '~/lib/i18n/messages/en/tradeChecklist/wizard';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistWizardMessages: Translated<
    typeof tradeChecklistWizardMessages
> = {
    accountCaption: '{account} account',
    accountType: 'Soort account',
    back: 'Terug',
    bias: { bearish: 'Bear', bullish: 'Bull', unclear: 'Onduidelijk' },
    biasConviction: 'Overtuiging van je bias',
    biasLegend: '{timeframe}-bias',
    bothSided: 'Liquiditeit aan beide kanten?',
    bothSidedDescription:
        'Knockout als dit aan staat: wacht tot één kant is geraakt.',
    clearAll: 'Alles wissen',
    dayType: 'Soort dag',
    dayTypeHints: {
        balanced: 'Gunstig voor een reversal',
        imbalanced: 'Gunstig voor een continuation',
    },
    dayTypes: { balanced: 'Balanced', imbalanced: 'Imbalanced' },
    displacement: 'Richting van de recente displacement',
    displacementHints: {
        away: 'Tegen de trade in',
        none: 'Nog geen expansie',
        toward: 'Ondersteunt de trade',
    },
    displacements: {
        away: 'Ervan af',
        none: 'Nog geen',
        toward: 'Richting DOL',
    },
    dolDistance: 'Afstand tot de DOL (R)',
    dolSingular: 'Eén duidelijk bepaalde DOL',
    dolSingularDescription: 'Eén duidelijk niveau boven of onder de prijs.',
    dolTaken: 'DOL al geraakt of ongeldig',
    dolTakenDescription: 'Knockout. Zo ja, dan is de trade ongeldig.',
    dolType: 'Soort DOL',
    expectedSlippage: 'Verwachte slippage (R)',
    flag: 'signaal',
    gradeSetup: 'Mijn setup beoordelen',
    knockoutFlag: 'knockout',
    macroWindow: 'Huidig macrovenster',
    mental: {
        boredomHunt: 'Verzin ik een trade omdat ik wil traden?',
        distracted: 'Ergens door afgeleid?',
        hesitation: 'Ben ik bang, terwijl de setup geldig is?',
        revengeOrFomo: 'Net een trade gemist of verlies genomen?',
    },
    mentalRules: {
        boredomHunt:
            'Als je van timeframe naar timeframe springt op zoek naar een setup, is die er niet. Loop weg.',
        distracted: 'Trade niet als je je niet volledig kunt focussen.',
        hesitation:
            'Klopt het technisch, voer dan uit. Wacht niet uit angst op extra bevestiging.',
        revengeOrFomo:
            'Jaag geen fills na en forceer geen trades om verlies terug te verdienen. Wacht op de volgende schone sessie.',
    },
    narrativeCoherent: 'Samenhangend verhaal',
    narrativeCoherentDetail:
        'De soort dag en de soort setup vertellen hetzelfde verhaal.',
    narrativeMismatch: 'Verhaal klopt niet',
    narrativeMismatchDetail:
        'Balanced dagen zijn gunstig voor een reversal, imbalanced dagen voor een continuation.',
    next: 'Volgende',
    notesPlaceholder: 'Vrije toelichting voor het journal.',
    opposingSweep: 'Recente sweep van liquiditeit aan de andere kant',
    opposingSweepDescription:
        'Heeft de prijs onlangs stops in de tegenovergestelde richting geraakt?',
    outsideWindow: 'Buiten macrovenster: knockout actief.',
    overExtended: 'Markt is al te ver doorgelopen',
    overExtendedDescription:
        'Lichte waarschuwing: late entries kosten punten in de score.',
    planMinimum: 'Minimum van je plan: {minimum, number}R',
    planMinimumBelow: 'Onder het minimum van je plan',
    planMinimumDetail:
        'Target min slippage. Het minimum van je plan is {minimum, number}R.',
    planMinimumMet: 'Haalt het minimum van je plan',
    quotaDescription:
        'Limiet in je plan: {limit, plural, one {# trade} other {# trades}} per venster per account.',
    quotaUsed: 'Quotum van dit venster al gebruikt?',
    riskHint: '{amount} risico',
    riskThisTrade: 'Risico van deze trade',
    selectAll: 'Alles selecteren',
    setupTypeHints: {
        continuation: 'Richting de HTF-draw',
        reversal: 'Aan het uiterste van een range',
    },
    softFlag: 'lichte waarschuwing',
    step: 'Stap {step, number} van {steps, number}',
    steps: {
        bias: {
            subtitle:
                'Lees de order flow van boven naar beneden. Eerst weekly, dan daily, en lager als dat nodig is.',
            title: 'HTF → LTF-bias',
        },
        context: {
            subtitle: 'Macrovenster, soort account en stand van je quotum.',
            title: 'Sessiecontext',
        },
        dol: {
            subtitle:
                'Waar de markt heen gaat. Eén prijsniveau erboven of eronder.',
            title: 'Draw on liquidity',
        },
        entry: {
            subtitle:
                'FVG als anker + confluences. Hoe meer PD arrays samenvallen, hoe hoger het cijfer.',
            title: 'Kwaliteit van de entry',
        },
        finals: {
            subtitle:
                'Laatste waarschuwingen en vrije notities voor het journal.',
            title: 'Laatste controles',
        },
        mental: {
            subtitle:
                'Knockouts. Elk signaal hier betekent: geen trade. Het uitvoeringsrisico weegt zwaarder dan de kwaliteit van de setup.',
            title: 'Voor de start: mentale staat',
        },
        rr: {
            subtitle: 'Target-R na slippage tegenover het minimum van je plan.',
            title: 'Risk / reward',
        },
        sl: {
            subtitle:
                'De SL moet achter het vereiste aantal PD arrays liggen. Anders: knockout.',
            title: 'Bescherming van de stop loss',
        },
        state: {
            subtitle:
                'Recente sweeps, richting van de displacement en of de dag gunstig is voor een reversal of een continuation.',
            title: 'Marktsituatie',
        },
    },
    stopExposed: 'Knockout: de stop is onbeschermd',
    stopHints: {
        bb: 'De SL ligt achter een duidelijke BB-structuur.',
        ob: 'De SL ligt achter een duidelijke OB-structuur.',
        swing: 'De SL ligt op een duidelijke swing high/low, niet op een willekeurig niveau.',
    },
    stopProtected: 'De stop is beschermd',
    stopRequirement:
        'Je plan vereist {required, plural, one {# PD array} other {# PD arrays}} achter de stop.',
    stops: {
        bb: 'Stop gekoppeld aan een Breaker Block',
        ob: 'Stop gekoppeld aan een Order Block',
        swing: 'Stop op een duidelijk swing point',
    },
    targetR: 'Target-R',
    timeframes: {
        daily: 'Daily',
        fifteenMin: '15m',
        fourHour: '4H',
        oneHour: '1H',
        weekly: 'Weekly',
    },
};
