import { type tradeChecklistWizardMessages } from '~/lib/i18n/messages/en/tradeChecklist/wizard';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistWizardMessages: Translated<
    typeof tradeChecklistWizardMessages
> = {
    accountType: 'Soort account',
    back: 'Terug',
    bias: { bearish: 'Omlaag', bullish: 'Omhoog', unclear: 'Onduidelijk' },
    biasConviction: 'Hoe zeker je bent van de richting',
    biasLegend: 'Richting, {timeframe}',
    bothSided: 'Zijn er koersdoelen aan beide kanten?',
    bothSidedDescription:
        'De prijs kan beide kanten op: wacht tot er één is geraakt.',
    dayType: 'Soort dag',
    dayTypeHints: {
        balanced: 'Past bij een omkering',
        imbalanced: 'Past bij een voortzetting',
    },
    dayTypes: { balanced: 'Zijwaarts', imbalanced: 'Eén richting' },
    displacement: 'Laatste sterke beweging',
    displacementHints: {
        away: 'Tegen de trade in',
        none: 'Nog geen sterke beweging',
        toward: 'Ondersteunt de trade',
    },
    displacements: {
        away: 'Van het doel af',
        none: 'Nog geen',
        toward: 'Naar het doel toe',
    },
    dolDistance: 'Afstand tot het doel (R)',
    dolSingular: 'Eén duidelijk koersdoel',
    dolSingularDescription: 'Eén niveau boven of onder de prijs.',
    dolTaken: 'Is het koersdoel al geraakt?',
    dolTakenDescription: 'Dan is er weinig meer te winnen.',
    dolType: 'Soort koersdoel',
    done: 'Klaar',
    effects: {
        costsPoints: 'Ja: kost punten.',
        none: 'Ja: verandert niets in je plan.',
        noTrade: 'Ja: geen trade.',
        warningOnly: 'Ja: alleen een waarschuwing.',
    },
    expectedSlippage: 'Verwachte slippage (R)',
    gradeSetup: 'Deze setup beoordelen',
    hours: {
        closed: 'Nu {now}. Geen handelstijden in je plan.',
        later: 'Nu {now}. Volgend tijdvak op {start}.',
        next: 'Nu {now}. Volgend tijdvak om {start}, over {wait}.',
        open: 'Nu {now}. Je zit in een tijdvak tot {end}.',
        wait: '{hours, plural, =0 {} other {# uur }}{minutes, number} min',
        yours: '{start} tot {end} bij jou',
    },
    jump: 'Naar een stap gaan',
    macroWindow: 'Handelstijden (tijd in New York)',
    mental: {
        boredomHunt: 'Zoek ik een trade omdat ik wil traden?',
        distracted: 'Leidt iets me af?',
        hesitation: 'Ben ik bang terwijl de setup goed is?',
        revengeOrFomo: 'Heb ik net een trade gemist of verloren?',
    },
    mentalRules: {
        boredomHunt: 'Als je ernaar moet zoeken, is hij er niet.',
        distracted: 'Een trade vraagt je volle aandacht.',
        hesitation: 'Klopt de setup, neem hem dan.',
        revengeOrFomo:
            'Probeer het niet terug te verdienen. Wacht op de volgende sessie.',
    },
    narrativeCoherent: 'Dag en setup passen bij elkaar',
    narrativeCoherentDetail: 'Dit soort setup past bij dit soort dag.',
    narrativeMismatch: 'Dag en setup passen niet',
    narrativeMismatchDetail:
        'Een zijwaartse dag past bij een omkering, een dag met één richting bij een voortzetting.',
    next: 'Volgende',
    noTargetHint: 'Kost punten',
    notesPlaceholder: 'Alles wat je over deze trade wilt onthouden.',
    opposingSweep: 'Stops aan de andere kant zijn geraakt',
    opposingSweepDescription:
        'Ging de prijs eerst door een top of bodem in de andere richting?',
    outsideWindow: 'Buiten je handelstijden',
    overExtended: 'Is de markt al ver doorgelopen?',
    overExtendedDescription: 'Je bent misschien te laat.',
    planMinimumBelow: 'Onder het minimum van je plan',
    planMinimumDetail:
        'Doel min slippage. Je plan vraagt minstens {minimum, number}R.',
    planMinimumMet: 'Haalt het minimum van je plan',
    planMinimumOpen: 'Vul een doel in om het met je plan te vergelijken',
    progress: 'Voortgang van de checklist',
    quotaDescription:
        'Je plan staat {limit, plural, one {# trade} other {# trades}} per tijdvak toe op elk account.',
    quotaUsed: 'Heb je de trades van dit tijdvak al genomen?',
    riskHint: '{amount} risico',
    ruleEffects: {
        costsPoints: 'Dit kost punten.',
        none: 'Dit verandert niets in je plan.',
        noTrade: 'Je plan sluit een trade uit.',
        warningOnly: 'Dit is alleen een waarschuwing.',
    },
    setupTypeHints: {
        continuation: 'Mee met de richting',
        reversal: 'Aan de rand van het prijsbereik',
    },
    step: 'Stap {step, number} van {steps, number}',
    steps: {
        bias: {
            subtitle:
                'Kijk eerst naar de weekgrafiek, dan naar de dag en lager.',
            title: 'Richting',
        },
        context: {
            subtitle: 'De tijd, het account en de trades die je over hebt.',
            title: 'Sessie',
        },
        dol: {
            subtitle: 'Waar de prijs heen gaat: één niveau erboven of eronder.',
            title: 'Koersdoel',
        },
        entry: {
            subtitle:
                'Hoe meer redenen op dezelfde prijs, hoe hoger de beoordeling.',
            title: 'Instap',
        },
        finals: {
            subtitle: 'Laatste waarschuwingen en je notities.',
            title: 'Laatste controles',
        },
        mental: {
            subtitle: 'Antwoord eerlijk. Onder elke vraag staat wat ja doet.',
            title: 'Hoe zit je erbij?',
        },
        rr: {
            subtitle:
                'Wat je na slippage wint, vergeleken met het minimum van je plan.',
            title: 'Opbrengst/risico',
        },
        sl: {
            subtitle: 'Wat er tussen de prijs en je stop staat.',
            title: 'Bescherming van de stop',
        },
        state: {
            subtitle: 'De laatste bewegingen en wat voor dag het is.',
            title: 'Markt',
        },
    },
    stopEffects: {
        costsPoints: 'Met minder kost het punten.',
        none: 'Met minder verandert er niets.',
        noTrade: 'Met minder is er geen trade.',
        warningOnly: 'Met minder krijg je een waarschuwing.',
    },
    stopExposed: 'Stop is niet genoeg beschermd',
    stopOpen: 'Vink aan wat je stop beschermt',
    stopProtected: 'De stop is beschermd',
    stopRequirement:
        'Je plan vraagt {required, plural, one {# prijszone} other {# prijszones}} achter de stop.',
    stops: {
        bb: 'Achter een breaker block',
        ob: 'Achter een order block',
        swing: 'Achter een duidelijke top of bodem',
    },
    targetR: 'Doel (R)',
    timeframes: {
        daily: 'Dag',
        fifteenMin: '15 minuten',
        fourHour: '4 uur',
        oneHour: '1 uur',
        weekly: 'Week',
    },
    windowClosed: 'Dit tijdvak is nu niet open',
    windowClosedDetail: 'De checklist telt het als binnen je handelstijden.',
};
