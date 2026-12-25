import { type propEngineAdvisorDifferenceReasonMessages } from '~/lib/i18n/messages/en/propEngine/advisor/differenceReason';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorDifferenceReasonMessages: Translated<
    typeof propEngineAdvisorDifferenceReasonMessages
> = {
    cause: {
        'no-gate-run': 'het is nog niet gecontroleerd',
        'retained-cushion-mismatch': 'er is een andere buffer gebruikt',
        'solve-cap-reached': 'de berekening was niet klaar',
        'stale-tree': 'de controle is verouderd',
    },
    override: {
        beyondNoise:
            'je payoutbedrag levert meer op dan het beste dat is gevonden',
        figures:
            '{overrideNet} met payouts van {overrideRequest}, {optimumNet} met {optimumRequest}; kans om het account te verliezen {overrideBust} en {optimumBust}; {cushion} blijft in het account ({basis}).',
        fromStart:
            'Over {days} funded dagen: {comparison}. Netto per maand: {figures}',
        fromState:
            'Over {days} funded dagen: {comparison}. Verwacht in totaal: {figures}',
        moreBust:
            'je payoutbedrag levert meer op dan het beste dat is gevonden, maar verliest vaker het account',
        underperforms: 'je payoutbedrag levert minder op dan het beste',
    },
    refusal: {
        'flat-below-one-contract':
            'het risico uit je regels is te klein voor één contract bij deze stop',
        'no-candidates':
            'voor dit plan en deze stop is er niets te vergelijken',
        'payout-override-rejected':
            'je eigen payoutbedrag is niet geldig, dus dat uit je regelboek wordt gebruikt',
    },
    text: {
        aggressiveOptimumChurn:
            'De firm kan dit als te agressief handelen zien: “{quote}”',
        assumedInputs:
            'Je hebt iets leeg gelaten, dus er wordt een standaardwaarde gebruikt.',
        candidatesLeftOut:
            '{count, plural, one {# risico} other {# risico’s}} weggelaten.',
        ceilingCap: 'Je stopt vandaag bij {ceiling} winst.',
        consistencyCap:
            'Meer dan {maximum} winst vandaag zou je payout uitstellen.',
        consistencyNotEvaluated: 'Dit plan heeft geen consistentieregel.',
        cushionCap:
            'Beperkt tot de {cushion} die nog boven de drawdownlimiet staat.',
        dailyLossCap: 'Je kunt op een dag hoogstens {limit} verliezen.',
        documentedLadderNeverFunded:
            'Je ladder slaagde in {sims} simulaties nooit.',
        documentedLadderNotScored:
            'Je ladder is niet vergeleken ({sims} simulaties).',
        dpGridMisaligned:
            'De drawdown van {drawdown} is niet door {step} te delen, dus dit is een schatting.',
        dpGridSaturation: 'Je saldo is zo hoog dat dit minder precies is.',
        dpIneligible: 'Dit is niet te berekenen: {reason}',
        dpModelGap: 'Deze berekening laat iets weg: {gap}',
        dpNotValidated: 'Niet gecontroleerd ({cause}).',
        dpObjectiveMismatch: 'Dit is voor een ander doel berekend.',
        dpPayoutPolicyMismatch: 'Dit is met een ander payoutbedrag berekend.',
        dpStateUnreached: 'Dag {day} is verder dan er is berekend.',
        engineInputsRefused: 'Dit is niet te berekenen: {refusal}.',
        engineLadderNeverFunded:
            'Zelfs de beste ladder slaagde in {sims} simulaties nooit.',
        firmMinimumAboveRequest:
            'Het minimum van de firm is {minimum}, meer dan jouw {requested}.',
        flatRiskIgnoresState:
            'Je regel riskeert altijd {documented}. Voor één trade zou {optimum} nu beter zijn ({gap}).',
        freshStartApproximation:
            'Berekend voor een nieuw account, niet voor je saldo.',
        gapExact: 'een exact verschil',
        gapInStandardErrors: '{count} keer de marge',
        horizonCreditOneRequest:
            'Er telt maar één payout mee die na {days} dagen nog openstaat.',
        liveFloorMinimumTrade:
            'Je live account staat op de drawdownlimiet. De kleinste trade is {isPlaced, select, yes {één contract bij je stop} other {één cent}}, {risk} risico, en elk verlies kost je het account. Je kunt ook stoppen met handelen.',
        liveFloorMinimumTradeLimited:
            '{trade} Je limieten laten maar {affordable} risico over.',
        liveFloorMinimumTradeRefused:
            '{trade} Je limieten laten er geen ruimte voor.',
        liveModelApproximation:
            'De algemene liveregels van de firm worden gebruikt.',
        liveNotModeled: 'De liveregels van deze firm zijn niet bekend.',
        liveTriggersNotChecked:
            'Er is niet gecontroleerd wanneer de firm een account live zet, dus de cijfers kunnen te hoog zijn.',
        noCushion:
            'Er staat niets meer boven de drawdownlimiet, dus er is geen ruimte voor een trade.',
        objectiveSpeedVsMonthlyNet:
            'Dit is de snelste keuze, niet die met het hoogste netto per maand.',
        payoutPolicyDiffers:
            'Je payoutbedrag is {headline}, maar dit gebruikt {engine}.',
        personalCap: 'Je eigen limiet is {cap} per trade.',
        planRulesChanged:
            'De regels van het plan zijn gewijzigd. Bereken het advies opnieuw.',
        remainingTargetCap: 'Tot het winstdoel is nog maar {remaining} nodig.',
        retainedCushionBasis:
            'De buffer die blijft staan is de hoogste van {rulebook} (je regelboek) en {d4} (het plan).',
        staleAdvice:
            'Je saldo is van {date} en te oud, dus er staan geen bedragen.',
        suspended: 'Dit account is opgeschort, dus er is geen advies.',
        wholeContractPlacement:
            'Naar beneden afgerond op {contracts, plural, one {# heel contract} other {# hele contracten}}.',
        withinNoise:
            'Het verschil van {gap} is minder dan {threshold}, dus ze zijn even goed.',
        wouldTriggerLive: 'Dit zou het account live zetten: {trigger}.',
    },
};
