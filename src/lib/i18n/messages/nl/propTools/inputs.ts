import { type propToolsInputsMessages } from '~/lib/i18n/messages/en/propTools/inputs';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsInputsMessages: Translated<
    typeof propToolsInputsMessages
> = {
    appliedLadder: {
        clear: 'Wissen',
        clearLabel: 'De toegepaste eval-ladder wissen',
        lead: {
            applied: 'Eval-ladder toegepast vanuit het ladderlab:',
            notUsedHere:
                'Eval-ladder toegepast vanuit het ladderlab, maar deze resultaten gebruiken hem niet:',
        },
        summary: '{rungs} per trade, {stop}',
        summaryWithLossCap:
            '{rungs} per trade, {stop}, hoogstens {losses} verliezen per dag',
    },
    inputs: {
        advanced: 'Geavanceerde instellingen',
        commission: 'Commissie ($)',
        commissionInfo:
            'Commissie per round trip in dollars, gerekend over elke trade.',
        compoundingStart: 'Startbedrag voor doorgroei ($)',
        compoundingStartInvalid: 'Vul een bedrag boven 0 in, zoals 2500,50',
        compoundingStartPlaceholder: 'optioneel, Enter om toe te passen',
        contractCapped:
            'Beperkt tot {amount}/trade in de eval - contractlimiet van {limit} {size, select, micro {micro} other {mini}} bij een stop van {stop}pt',
        contractFits:
            'Past binnen de contractlimiet van de eval bij een stop van {stop}pt',
        copyAccounts: 'Accounts met copy-trading',
        copyAccountsMax: 'max. {max} bij {firm}',
        coupon: 'Kortingscode',
        dayStopHint:
            'Begrens het traden binnen de dag: stop na de eerste winst, na K verliezen of bij een doel in $.',
        dayStopRule: 'Dagstopregel',
        earlyWithdrawal: 'Eenmalige vroege opname',
        earlyWithdrawalInfo:
            'Neem één keer, na de vereiste payoutdagen en voordat de buffer is gehaald, tot {share} van de winst op (minstens {minimum}) terwijl de rest blijft staan. Telt als de eerste payout, dus de MLL gaat naar start + $\u{A0}100 en staat dan vast, waardoor er weinig cushion overblijft. Staat standaard uit.',
        fundedHorizonInfo:
            'Het aantal funded handelsdagen dat na slagen wordt gesimuleerd. Overleven in funded, payouts en het horizoncredit in netto per maand worden over deze periode gemeten.',
        fundedResetNote: '{terms} De resetkorting geldt. Staat standaard uit.',
        idleDay: 'Kans op een dag zonder trade',
        idleDayInfo:
            'De kans dat een dag geen enkele trade heeft. Telt alleen bij plannen waarvan de regel voor sluiting door inactiviteit is gemodelleerd (bijv. MFFU Rapid EOD).',
        liveTransferHazard: 'Kans op live-overgang per betaalde payout',
        liveTransferHazardInfo:
            'De kans dat de firm het account na een betaalde payout live zet, waarmee de gesimuleerde payouts stoppen. Dit is jouw aanname, geen regel van de firm. Bij 0 worden overgangen niet meegerekend, zoals voorheen. Alleen het strategielab gebruikt dit; de resultaten, sizing, vergelijken en de andere tools rekenen het niet mee. In het lab loopt een account met een instrument en stop in punten, op een plan met een geverifieerd liveplan, daarin door; anders telt de rest van een overgezet account als $\u{A0}0.',
        maxAttempts: 'Max. aantal pogingen',
        maxEvalDays: 'Max. evaldagen',
        notTaken: 'Niet gebruikt',
        payoutRequestHint:
            'Hoeveel je per payout opneemt. Leeg betekent alles opnemen boven de cushion die blijft staan.',
        payoutRequestPlaceholder: 'Alles opnemen',
        rebuyLagInfo:
            'Het aantal handelsdagen dat een accountplek leeg staat voor elke evalpoging, ook de eerste: opnieuw kopen, inloggegevens ontvangen, controle van de activatie. Nul is de standaard van de engine; de accountpagina biedt de wachttijd die uit je eigen vervangingen is gemeten.',
        reset: 'Resetten',
        retainedCushionInfo:
            'Hoe ver boven de drawdown-ondergrens een gesimuleerde payout stopt. Minstens de volledige funded drawdown van het plan ({floor}). Geen enkele echte trader haalt de cushion bij elke opname helemaal leeg, dus een lagere waarde wordt opgetrokken naar dit minimum.',
        rewardToRisk: 'Reward : Risk (RR)',
        rewardToRiskValue: '{ratio} : 1',
        riskOfAccount: '≈ {percent} van het account',
        riskOnSize: '≈ {amount} op $ {size}K',
        riskPerTrade: 'Risico per trade (1R)',
        riskPresets: 'Vaste risicopercentages',
        riskUnit: 'Eenheid voor risico',
        seed: 'Random seed',
        taken: 'Gebruikt',
        title: 'Jouw tradingsysteem',
        tradesPerDay: 'Trades per dag',
        trials: 'Monte Carlo-simulaties',
        winrate: 'Winstpercentage',
    },
    inputsSummary: {
        edit: 'Invoer aanpassen',
        editDescription:
            'Firm, plan en tradinginvoer die alle tools delen. Wijzigingen gelden op deze pagina terwijl je typt.',
        field: {
            firm: 'Firm',
            'funded-horizon': 'Funded horizon',
            'opt-ins': 'Extra opties',
            plan: 'Plan',
            'rebuy-lag': 'Wachttijd bij opnieuw kopen',
            'reward-to-risk': 'Reward:risk',
            risk: 'Risico',
            'rung-sizing': 'Rung groter dan de ruimte',
            'trades-per-day': 'Trades per dag',
            winrate: 'Winstpercentage',
        },
        noOptIns: 'Geen',
        riskDollars: '{amount} per trade',
        riskPercent: '{percent} van het account ({amount}) per trade',
        title: 'Invoer',
    },
    objective: {
        automatic:
            'Automatisch gekozen: je beschikbare bankroll van {available} ligt onder je {threshold}, {scope}. Kies hier een ander doel om dit te wijzigen.',
        bankrollFailed:
            'Je bankroll kon niet worden geladen, dus het doel is niet gekozen op basis van je bankrolldrempel.',
        engineOptimum:
            'De rij met een ster is het optimum van de engine voor deze sweep, niet de gedocumenteerde sizing: dat optimum gaat uit van geen daily profit cap in de eval en van één risico per trade voor zowel de eval- als de funded fase. Ruin first en cash per cyclus veranderen de gedocumenteerde sizing niet.',
        evalLadder:
            'Gedocumenteerde sizing: het evalrisico volgt de ladderrungs van {owner}; {funded}.',
        evalMaxRisk:
            'Gedocumenteerde sizing: het evalrisico is het maximum dat de beperkingen in {owner} toelaten, met een daily profit cap van {multiple}x dat risico; {funded}.',
        fundedRisk: 'het funded risico is vast {amount} per trade',
        ruinFirstNote:
            'Ruin first rangschikt de plannen om te kopen; de risicosizing blijft op netto per maand, omdat evals het meeste riskeren dat de limieten van het plan toelaten',
        rulebookFailed:
            'Je regelboek kon niet worden geladen, dus het doel is niet gekozen op basis van je bankrolldrempel.',
        scopePlan:
            'dus je bankroll koos {objective}, dat de plannen om te kopen rangschikt; de sizing op deze pagina blijft op {effective}',
        scopeRank: 'dus deze pagina sorteert op {objective}',
        select: 'Doel voor de sortering',
        threshold: 'drempel voor het doel',
        thresholdAmount: 'drempel van {amount} voor het doel',
    },
    screenHour: {
        accountsHint: 'Heel getal, minstens 1',
        accountsPerSession: 'Accounts per sessie',
        all: 'Alles',
        hoursHint: 'Een aantal uren boven 0',
        hoursPerDay: 'Uren per dag',
        off: 'uit',
        showTop: 'Toon top',
        top: 'Top {count}',
        topDisabled: 'Vul eerst uren per dag en accounts per sessie in',
    },
};
