import { type propEngineAdvisorDpAdviceMessages } from '~/lib/i18n/messages/en/propEngine/advisor/dpAdvice';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorDpAdviceMessages: Translated<
    typeof propEngineAdvisorDpAdviceMessages
> = {
    gap: {
        consistencyGridTruncates:
            'saldo’s met meer dan {top} boven de drawdownlimiet tellen als {top}',
        continuousRiskAssumed:
            'risico’s worden niet op hele contracten afgerond',
        dayStopRuleNotModeled:
            'je regel om voor de dag te stoppen telt niet mee',
        evalGridMisaligned:
            'de evaldrawdown van {drawdown} is niet door {step} te delen',
        stateAtGridTop: 'je saldo is hoger dan er is berekend',
    },
    gateFailure: {
        'below-best-flat': 'een vast risico doet het beter',
        'instrument-mismatch': 'er is een ander instrument gebruikt',
        'no-gate-run': 'dit plan is niet gecontroleerd',
        'payout-policy-mismatch': 'er is een ander payoutbedrag gebruikt',
        'retained-cushion-mismatch': 'er is een andere buffer gebruikt',
        'solve-not-converged': 'de berekening was niet klaar',
        'stale-tree': 'de controle is verouderd',
        'stop-mismatch': 'er is een andere stop gebruikt',
    },
    gateFailureWithResult: '{failure}: {result}',
    gateMetric: {
        'credit-free': 'uitbetaald',
        'credit-inclusive': 'met de laatste open payout',
    },
    gateResult: {
        belowFlat: '{ratio}× het beste vaste risico ({metric})',
        belowFlatAmounts:
            '{dp} in plaats van {flat} met het beste vaste risico ({metric})',
        cushion: 'buffer {dp} in plaats van {flat}',
        exitCode: 'fout {code}',
        iterations: '{count} van {minimum} rondes',
        solveCapReached: 'te vroeg gestopt',
        unconvergedLevels:
            '{count, plural, one {# niveau niet klaar} other {# niveaus niet klaar}}',
    },
    ineligible: {
        'eval-phase':
            'de evalregels van {plan} zijn te ingewikkeld voor deze berekening',
        'funded-phase':
            'de funded regels van {plan} zijn te ingewikkeld voor deze berekening',
        'instant-funded': '{plan} heeft geen eval',
    },
    modelGap: {
        calendarWeekInactivity:
            'het account kan sluiten na een week zonder trade ({sessions} handelsdagen), wat hier niet meetelt',
        fundedGridSaturation:
            'op {share} van de funded dagen is het saldo hoger dan er is berekend',
        lifetimeDollarCap:
            'het plan betaalt in totaal hoogstens {cap} uit, wat hier niet meetelt',
        payoutCountTier:
            'de payoutlimiet verandert bij payout {payout}, maar alleen de eerste {cap} payouts tellen',
        payoutFloorRelease:
            'na een payout gaat de drawdownlimiet terug naar het begin, waardoor dit resultaat iets te hoog is',
        payoutTriggeredLock:
            'de drawdownlimiet blijft pas staan na de eerste payout, waardoor dit resultaat iets te laag is',
    },
    planGap: 'Dit plan: {gap}.',
    samplesUnavailable: {
        'eval-day-past-horizon': 'de eval duurt langer dan er is berekend',
        'eval-elapsed-days-missing':
            'vul in hoeveel dagen de eval heeft geduurd',
        'eval-rows-suppressed': 'dit plan is niet gecontroleerd',
        'eval-state-unreached': 'je saldo zit niet in de berekening',
        'funded-cycle-counts-invalid':
            'de dagen sinds je laatste payout kunnen niet kloppen',
        'funded-level-unreachable':
            'je aantal payouts is niet mogelijk met dit plan',
        'not-eligible': 'de regels van dit plan zijn te ingewikkeld',
    },
};
