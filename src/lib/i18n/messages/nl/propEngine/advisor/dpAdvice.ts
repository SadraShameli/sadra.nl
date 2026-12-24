import { type propEngineAdvisorDpAdviceMessages } from '~/lib/i18n/messages/en/propEngine/advisor/dpAdvice';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorDpAdviceMessages: Translated<
    typeof propEngineAdvisorDpAdviceMessages
> = {
    gap: {
        consistencyGridTruncates:
            'De consistency-regel stopt het DP-cushionraster bij {top}, waardoor elke stand daarboven wordt afgekapt.',
        continuousRiskAssumed:
            'Het risico is berekend als een doorlopend dollarbedrag (geen instrument en stop), dus niet geplaatst in hele contracten.',
        dayStopRuleNotModeled:
            'De gedocumenteerde dagstopregel is niet gemodelleerd door de funded DP.',
        evalGridMisaligned:
            'De evaldrawdown {drawdown} is geen heel veelvoud van de cushionstap van {step}; alleen ter informatie.',
        stateAtGridTop:
            'Je stand zit aan de bovenkant van het DP-raster, dus het risico is daar vastgezet.',
    },
    gateFailure: {
        'below-best-flat': 'de gate-run ligt onder het beste vaste beleid',
        'instrument-mismatch':
            'de gate-run gebruikte een ander instrument dan de vaste baseline',
        'no-gate-run': 'voor dit plan is geen gate-run vastgelegd',
        'payout-policy-mismatch':
            'de gate-run gebruikte een ander payoutbeleid dan de vaste baseline',
        'retained-cushion-mismatch':
            'de gate-run gebruikte een andere behouden cushion dan de vaste baseline',
        'solve-not-converged': 'de oplossing van de gate-run convergeerde niet',
        'stale-tree':
            'de gate-run is niet gedateerd na de vastgelegde engine-audit, of heeft geen engineverwijzing',
        'stop-mismatch':
            'de gate-run gebruikte een andere stop dan de vaste baseline',
    },
    gateFailureWithResult: '{failure}: {result}',
    gateMetric: {
        'credit-free': 'zonder credit',
        'credit-inclusive': 'inclusief credit',
    },
    gateResult: {
        belowFlat: '{ratio}x het beste vaste beleid ({metric})',
        belowFlatAmounts:
            '{dp} tegenover {flat} voor het beste vaste beleid ({metric})',
        cushion:
            'behouden cushion van de DP {dp} tegenover de vaste baseline {flat}',
        exitCode: 'exitcode {code}',
        iterations: '{count} van {minimum} iteraties',
        solveCapReached: 'limiet van de solver bereikt',
        unconvergedLevels:
            '{count, plural, one {# niet-geconvergeerd funded niveau} other {# niet-geconvergeerde funded niveaus}}',
    },
    ineligible: {
        'eval-phase':
            '{plan}: de evalfase is niet geschikt voor de DP (intraday trailing drawdown, een daily loss limit in de eval die doorlopend schaalt met de hoogste winst op dagslot (PeakProfitShare), of een evalniveau op basis van de intradaypiek (TierBasis.PeakIntradayProfit), die de eval-DP niet bijhoudt).',
        'funded-phase':
            '{plan}: de funded fase is niet geschikt voor de DP (intraday trailing drawdown, een daily loss limit in funded die doorlopend schaalt met de hoogste winst op dagslot (PeakProfitShare), geen drawdown die vast komt te zitten / payouteffect ReleaseFloor, of een payoutlimiet op basis van het totale aantal kwalificerende dagen (QualifyingDaysMilestonePayoutCap)).',
        'instant-funded':
            '{plan} is direct funded, dus er is geen evalfase voor de DP om op te lossen. Gebruik in plaats daarvan een sweep met een vast beleid voor de funded fase (cli prop optimize funded).',
    },
    modelGap: {
        calendarWeekInactivity:
            'sluit zijn funded fase bij een lege kalenderweek van {sessions} sessies, wat deze exacte DP niet modelleert (hij houdt alleen Plan.maxConsecutiveIdleDays bij als lopende telling van dagen zonder trade): een kans op dagen zonder trade boven nul sluit hier geen enkel account wegens inactiviteit',
        fundedGridSaturation:
            'zijn funded replay meldt dat {share} van de funded simulatiedagen een cushion of saldo na payout heeft op of boven de bovenkant van het raster van deze DP (N-86): die dagen zijn vastgezet op de bovenste cel, wat zowel de voorspelde waarde als het beleid daar vertekent, dus vertrouw de empirische run boven het door de DP voorspelde tempo',
        lifetimeDollarCap:
            'heeft een limiet op payouts in totaal van {cap} (maxLifetimePayoutDollars) die deze DP volledig negeert: hij herstelt FundedCycleTracker.cumulativePayout vanuit geen enkele stand, dus hij is optimistisch over payouts voorbij dat totaal',
        payoutCountTier:
            'heeft een payoutlimiet per aantal payouts met een niveau vanaf payout #{payout}, voorbij de limiet van {cap} payouts die deze DP onderscheidt, en aantallen payouts daarboven vallen in de bovenste groep, dus dat niveau is niet exact gemodelleerd',
        payoutFloorRelease:
            'zet zijn funded drawdown-ondergrens bij elke payout terug op breakeven (PayoutFloorEffect.ReleaseFloor), en met het standaardraster van deze DP overschatte het voorspelde tempo zijn eigen empirische replay op TopStep-plannen (audit N-89). De evalhelft van dat verschil, waarbij de eval-DP een geslaagde eval meetelde door te interpoleren tussen cushionpunten, is er niet meer: de eval-DP waardeert elke cushion exact. Opnieuw gemeten na die wijziging (2026-10-02, standaardraster) overschatte het voorspelde tempo de replay nog steeds met 20% op TopStep No-fee Standard en 5% op FTMO Growth, volledig in de funded helft, die nog niet is opgelost: vertrouw de empirische replay boven het voorspelde tempo, en vergelijk het resultaat met de beste rij met vast bedrag uit optimize funded',
        payoutTriggeredLock:
            'zet zijn funded drawdown pas vast bij de eerste payout (geen winsttrigger), dus de ondergrens kan voor die payout onbegrensd meelopen terwijl het raster van deze DP voor het vastzetten stopt bij een vast veelvoud van de drawdown. Afwijkingen daarvoorbij vallen in de bovenste groep, dus de DP onderschat het saldo (en de eerste payout) in die zeldzame standen met hoge winst voor de eerste payout, wat hem licht pessimistisch maakt',
    },
    planGap: 'Dit plan: {gap}.',
    samplesUnavailable: {
        'eval-day-past-horizon':
            'het account is voorbij de evalhorizon van de DP',
        'eval-elapsed-days-missing':
            'de snapshot heeft geen verstreken evaldagen om de stand op de dagas van de DP te plaatsen',
        'eval-rows-suppressed':
            'evalrijen worden alleen getoond voor een gevalideerd plan',
        'eval-state-unreached': 'de DP bereikt deze evalstand nooit',
        'funded-cycle-counts-invalid':
            'de opnieuw opgebouwde funded cyclus heeft een ongeldige telling',
        'funded-level-unreachable':
            'de opnieuw opgebouwde funded stand zit op een niveau dat dit plan nooit kan bereiken',
        'not-eligible': 'het plan is niet geschikt voor de DP',
    },
};
