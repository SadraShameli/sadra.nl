import { type tradeChecklistReasonsMessages } from '~/lib/i18n/messages/en/tradeChecklist/reasons';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistReasonsMessages: Translated<
    typeof tradeChecklistReasonsMessages
> = {
    balancedCoherent:
        'Balanced dag met een reversal aan het uiterste van de range: samenhangend verhaal.',
    biasAligned: 'Weekly + daily op één lijn: {direction}.',
    biasAlignedNote: 'Weekly + daily op één lijn',
    biasPartialNote: 'Deels op één lijn',
    biasUnclear: 'Bias op de hogere timeframes is onduidelijk.',
    bothSided: 'Liquiditeit aan beide kanten: wacht tot één kant is geraakt.',
    confluencesMissing:
        'Voeg nog {count, plural, one {# confluence} other {# confluences}} toe bij de entry om de setupkwaliteit van een A te halen.',
    confluencesNone: 'Geen bijpassende confluences bij de entry.',
    confluencesNote:
        '{count, plural, one {# confluence} other {# confluences}}',
    confluencesStacked:
        '{count, number} confluences vallen samen bij de entry ({confluences}).',
    displacementAway:
        'Displacement van de DOL af: de order flow spreekt de setup tegen.',
    displacementToward: 'De displacement wijst richting de draw on liquidity.',
    distracted: 'Afgeleid: het uitvoeringsrisico is te hoog om te traden.',
    dolClear: 'Duidelijke draw on liquidity ({liquidity}).',
    dolFar: 'Draw op {distance, number}R afstand: risico dat de beweging halverwege stukloopt.',
    dolMissing: 'Geen duidelijke draw on liquidity.',
    dolNear: 'Draw op slechts {distance, number}R afstand: weinig ruimte.',
    dolNotSingular:
        'De draw on liquidity is niet eenduidig / duidelijk bepaald.',
    dolRoom:
        'Draw ligt op {distance, number}R afstand: genoeg ruimte naar het target.',
    dolTaken: 'Draw on liquidity al geraakt of ongeldig.',
    flags: {
        boredomHunt: 'uit verveling setups zoeken',
        distracted: 'gebrek aan focus',
        hesitation: 'aarzeling',
        revengeOrFomo: 'impuls uit revenge / FOMO',
    },
    fvgEntry: 'Entry op een Fair Value Gap.',
    fvgMissing: 'De entry ligt niet op een FVG.',
    hesitation:
        'Aarzeling aangegeven: de uitvoering kan afwijken van het plan.',
    imbalancedCoherent:
        'Imbalanced dag met HTF-continuation: samenhangend verhaal.',
    incoherent:
        'De soort setup past niet bij de soort dag (geen samenhangend verhaal).',
    insideWindow: 'Je zit nu binnen een toegestaan macrovenster.',
    inventedSetup: 'Deze setup is uit verveling bedacht. Loop weg.',
    knockoutImprovement:
        'Wacht op het volgende geldige venster met een helder hoofd en een beschermde setup.',
    knockoutViolation: 'Een knockout sluit deze trade uit.',
    lowerTimeframesConfirm: 'De lagere timeframes bevestigen de HTF-lezing.',
    mentalClear:
        'Alle vier de mentale checks gehaald: helder hoofd voor de uitvoering.',
    mentalClearNote: 'Helder hoofd.',
    mentalFlagged: 'Mentale signalen aangegeven: {flags}.',
    mentalFlagsNote: '{count, plural, one {# signaal} other {# signalen}}.',
    outsideWindow: 'Buiten het macrovenster.',
    outsideWindows: 'Buiten de ingestelde macrovensters.',
    overExtended:
        'De markt is al te ver doorgelopen: risico op een late entry.',
    quotaUsed: 'Het quotum voor dit venster is op dit account al gebruikt.',
    revengeOrFomo: 'Impuls uit revenge / FOMO herkend. Neem geen trade.',
    rrBelowMinimum:
        'Verwachte {expected, number, ::.0}R ligt onder het minimum van je plan van {minimum, number}R.',
    rrExceptional:
        'Verwachte {expected, number, ::.0}R na slippage: uitzonderlijke opbrengst.',
    rrLiftTarget:
        'Verhoog het target of zet de stop dichterbij om minstens {minimum, number}R netto te halen.',
    rrMeetsMinimum:
        'Verwachte {expected, number, ::.0}R haalt het minimum van je plan ({minimum, number}R).',
    rrNote: '{expected, number, ::.0}R netto',
    rrZero: 'De verwachte R is nul of negatief na slippage.',
    stopExposed: 'De stop loss wordt door geen enkele PD array beschermd.',
    stopMissingArrays:
        'Voeg nog {count, plural, one {# PD array} other {# PD arrays}} toe bij de stop om de vereiste bescherming te halen.',
    stopNote: '{count, number}/{required, number}',
    stopProtected:
        'Stop beschermd door {count, number} PD arrays (doel {required, number}).',
    stopUnderProtected:
        'De stop heeft maar {count, number}/{required, number} PD arrays, dus de bescherming is onvoldoende.',
    sweepMissing:
        'Geen recente sweep aan de andere kant, dus entries zijn minder beschermd.',
    sweepPresent:
        'Er was een recente sweep van de liquiditeit aan de andere kant.',
    weeklyMissing:
        'Wacht tot de weekly op één lijn ligt om de bias naar het niveau van een A te tillen.',
};
