import { type propToolsInputsMessages } from '~/lib/i18n/messages/en/propTools/inputs';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsInputsMessages: Translated<
    typeof propToolsInputsMessages
> = {
    appliedLadder: {
        clear: 'Verwijderen',
        clearLabel: 'De eval-ladder verwijderen',
        lead: {
            applied: 'Eval-ladder in gebruik:',
            notUsedHere: 'Je eval-ladder wordt op deze pagina niet gebruikt:',
        },
        summary: '{rungs} per trade, {stop}',
        summaryWithLossCap:
            '{rungs} per trade, {stop}, hoogstens {losses} verliezen per dag',
    },
    inputs: {
        advanced: 'Geavanceerde instellingen',
        commission: 'Commissie ($)',
        commissionInfo:
            'Wat één trade aan commissie kost, in- en uitstappen samen.',
        compoundingStart: 'Startkapitaal ($)',
        compoundingStartInvalid: 'Vul een bedrag boven 0 in.',
        compoundingStartPlaceholder: 'Bijvoorbeeld 2.500',
        contractCapped:
            'Hoogstens {amount} per trade in de eval: {limit} {size, select, micro {micro} other {mini}} contracten met een stop van {stop} punten',
        contractFits:
            'Past binnen de contractlimiet van de eval met een stop van {stop} punten',
        copyAccounts: 'Gekopieerde accounts',
        copyAccountsMax: 'Hoogstens {max} bij {firm}',
        coupon: 'Kortingscode',
        dayStopHint: 'Wanneer je stopt voor die dag.',
        dayStopRule: 'Stoppen voor de dag',
        earlyWithdrawal: 'Eenmalige vroege opname',
        earlyWithdrawalInfo:
            'Neem één keer tot {share} van de winst op (minstens {minimum}), voordat je de vereiste buffer hebt. Het telt als je eerste payout en er blijft weinig buffer over.',
        fundedHorizonInfo:
            'Hoeveel handelsdagen na het slagen worden gesimuleerd.',
        fundedResetNote: '{terms} De resetkorting geldt.',
        idleDay: 'Kans op een dag zonder trade',
        idleDayInfo:
            'Telt alleen bij plannen die een account sluiten als je niet handelt.',
        liveTransferHazard: 'Kans om live te gaan na een payout',
        liveTransferHazardInfo:
            'Hoe vaak je verwacht dat de firm een account na een payout live zet. Dit is je eigen schatting, geen regel van de firm, en alleen het strategielab gebruikt die.',
        maxAttempts: 'Hoogstens aantal pogingen',
        maxEvalDays: 'Hoogstens aantal evaldagen',
        notTaken: 'Niet gebruikt',
        payoutRequestHint:
            'Laat leeg om alles op te nemen boven de buffer die je houdt.',
        payoutRequestPlaceholder: 'Alles opnemen',
        rebuyLagInfo:
            'Handelsdagen tussen het verlies van een account en het begin van het volgende.',
        reset: 'Resetten',
        retainedCushionInfo:
            'Wat je bij een payout in het account laat, boven de drawdownlimiet. Minstens {floor}, de volledige funded drawdown van het plan.',
        rewardToRisk: 'Opbrengst/risico',
        rewardToRiskValue: '{ratio}:1',
        riskOfAccount: 'Ongeveer {percent} van het account',
        riskOnSize: 'Ongeveer {amount} op $ {size}K',
        riskPerTrade: 'Risico per trade (1R)',
        riskPresets: 'Veelgebruikte risico’s',
        riskUnit: 'Risico in',
        seed: 'Willekeurig getal voor de simulatie',
        taken: 'Gebruikt',
        title: 'Hoe je handelt',
        tradesPerDay: 'Trades per dag',
        trials: 'Simulaties',
        winrate: 'Winstpercentage',
    },
    inputsSummary: {
        edit: 'Invoer aanpassen',
        editDescription:
            'Elke tool gebruikt deze invoer. Wijzigingen gelden meteen.',
        field: {
            firm: 'Firm',
            'funded-horizon': 'Funded dagen',
            'opt-ins': 'Extra opties',
            plan: 'Plan',
            'rebuy-lag': 'Dagen tot nieuwe koop',
            'reward-to-risk': 'Opbrengst/risico',
            risk: 'Risico',
            'rung-sizing': 'Als een risico te groot is',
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
            'Automatisch gekozen: je bankroll van {available} ligt onder je {threshold}, {scope}.',
        bankrollFailed:
            'Je bankroll kon niet worden geladen, dus dit doel is niet voor je gekozen.',
        engineOptimum:
            'De ster staat bij het beste risico in deze simulatie. Je eigen regels tellen daarin niet mee.',
        evalLadder:
            'Jouw regels: in de eval volg je de ladder van {owner}; {funded}.',
        evalMaxRisk:
            'Jouw regels: in de eval riskeer je het meeste dat mag volgens {owner} en stop je voor de dag bij een winst van {multiple}× dat risico; {funded}.',
        fundedRisk: 'funded riskeer je {amount} per trade',
        ruinFirstNote:
            '“Eerst overleven” sorteert alleen de plannen om te kopen. Het risico per trade blijft gericht op netto per maand.',
        rulebookFailed:
            'Je regelboek kon niet worden geladen, dus dit doel is niet voor je gekozen.',
        scopePlan:
            'dus {objective} sorteert de plannen om te kopen; het risico op deze pagina blijft gericht op {effective}',
        scopeRank: 'dus deze pagina is gesorteerd op {objective}',
        select: 'Doel',
        threshold: 'grens voor dit doel',
        thresholdAmount: 'grens van {amount}',
    },
    screenHour: {
        accountsHint: 'Een heel getal van minstens 1.',
        accountsPerSession: 'Accounts tegelijk',
        all: 'Alles',
        hoursHint: 'Een getal boven 0.',
        hoursPerDay: 'Uren per dag',
        off: 'Uit',
        showTop: 'Tonen',
        top: 'Eerste {count}',
        topDisabled: 'Vul eerst de uren per dag en de accounts in.',
    },
};
