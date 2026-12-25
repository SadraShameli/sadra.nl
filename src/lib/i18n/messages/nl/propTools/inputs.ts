import { type propToolsInputsMessages } from '~/lib/i18n/messages/en/propTools/inputs';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsInputsMessages: Translated<
    typeof propToolsInputsMessages
> = {
    appliedLadder: {
        clear: 'Verwijderen',
        clearLabel: 'De evalladder verwijderen',
        lead: {
            applied: 'Evalladder in gebruik:',
            notUsedHere: 'Je evalladder wordt op deze pagina niet gebruikt:',
        },
        summary: '{rungs} per trade, {stop}',
        summaryWithLossCap:
            '{rungs} per trade, {stop}, hoogstens {losses} verliezen per dag',
    },
    inputs: {
        advanced: 'Meer instellingen',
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
        dayStopHint: 'Wanneer je stopt voor die dag.',
        dayStopRule: 'Stoppen voor de dag',
        earlyWithdrawal: 'Eenmalige vroege opname',
        earlyWithdrawalInfo:
            'Neem één keer tot {share} van de winst op (minstens {minimum}), voordat je de vereiste buffer hebt. Het telt als je eerste payout en er blijft weinig buffer over.',
        fundedHorizonInfo:
            'Hoeveel handelsdagen na het halen van de eval worden gesimuleerd.',
        fundedResetNote: '{terms} De resetkorting geldt.',
        idleDay: 'Kans op een dag zonder trade (%)',
        idleDayInfo:
            'Op zo’n dag neem je geen trade, dus alles duurt langer. Sommige plannen sluiten ook een account als je niet handelt.',
        instrumentInfo:
            'Met een instrument en een stop blijft je risico binnen de contractlimiet van de firm.',
        liveTransferHazard: 'Kans om live te gaan na een payout (%)',
        liveTransferHazardInfo:
            'Hoe vaak je verwacht dat de firm een account na een payout live zet. Dit is je eigen schatting, geen regel van de firm. Alleen Strategielab, Bankroll en Optimizer gebruiken die.',
        maxAttempts: 'Hoogstens aantal pogingen',
        maxEvalDays: 'Hoogstens aantal evaldagen',
        notTaken: 'Niet gebruikt',
        payoutRequestHint:
            'Laat leeg om alles op te nemen boven de buffer die je houdt.',
        payoutRequestPlaceholder: 'Alles opnemen',
        planTitle: 'Firm en plan',
        rebuyLagInfo:
            'Handelsdagen tussen het verlies van een account en het begin van het volgende.',
        retainedCushionInfo:
            'Wat je bij een payout in het account laat, boven de drawdownlimiet. Minstens {floor}, de volledige funded drawdown van het plan.',
        rewardToRisk: 'Opbrengst/risico',
        riskOfAccount: 'Ongeveer {percent} van het account',
        riskOnSize: 'Ongeveer {amount} op $ {size}K',
        riskPerTrade: 'Risico per trade (1R)',
        riskPresets: 'Veelgebruikte risico’s',
        riskUnit: 'Risico in',
        seed: 'Willekeurig getal voor de simulatie',
        stopMissing: 'Vul een stop in om dit instrument te gebruiken.',
        taken: 'Gebruikt',
        title: 'Hoe je handelt',
        tradesPerDay: 'Trades per dag',
        trials: 'Simulaties',
        winrate: 'Winstpercentage',
    },
    inputsSummary: {
        done: 'Klaar',
        edit: 'Invoer aanpassen',
        editDescription:
            'Alle tools behalve de payoutplanner en Positiegrootte gebruiken deze invoer. Wijzigingen gelden direct.',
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
            winrate: 'Winst%',
        },
        invalid:
            'Een gemarkeerd veld telt nog niet mee: de resultaten houden de laatste geldige waarde.',
        riskDollars: '{amount} per trade',
        riskPercent: '{percent} van het account ({amount}) per trade',
        title: 'Invoer',
    },
    objective: {
        aims: 'De ster gaat uit van “{effective}”.',
        automatic:
            'Automatisch gekozen: je bankroll van {available} ligt onder je {threshold}.',
        bankrollFailed:
            'Je bankroll kon niet worden geladen, dus dit doel is niet voor je gekozen.',
        evalLadder: 'In de eval volg je de ladder van {owner}; {funded}.',
        evalMaxRisk:
            'In de eval riskeer je het meeste dat mag volgens {owner} en stop je voor de dag bij een winst van {multiple}× dat risico; {funded}.',
        fundedRisk: 'funded riskeer je {amount} per trade',
        hint: {
            compare: {
                'cycle-cash':
                    'Plannen die van eval tot funded het meest opleveren staan bovenaan.',
                'monthly-net':
                    'Plannen die per maand het meest opleveren staan bovenaan.',
                'ruin-first':
                    'Plannen met de kleinste kans op verlies staan bovenaan.',
            },
            'documented-rules': {
                'cycle-cash':
                    'De ster staat bij het risico dat van eval tot funded het meest oplevert.',
                'monthly-net':
                    'De ster staat bij het risico dat per maand het meest oplevert.',
                'ruin-first':
                    'De ster staat bij het risico dat per maand het meest oplevert.',
            },
        },
        rulebookFailed:
            'Je regelboek kon niet worden geladen, dus dit doel is niet voor je gekozen.',
        select: 'Doel',
        stillAims:
            'Dit doel sorteert alleen plannen; de ster gaat uit van “{effective}”.',
        threshold: 'grens voor dit doel',
        thresholdAmount: 'grens van {amount}',
    },
    screenHour: {
        accountsHint: 'Vul een heel getal van minstens 1 in.',
        accountsPerSession: 'Accounts tegelijk',
        all: 'Alles',
        example: 'Bijvoorbeeld {value}',
        hint: 'Vul beide in om te zien wat elk plan per uur achter het scherm oplevert. Daarna kun je alleen de beste tonen.',
        hoursHint: 'Vul een getal boven 0 in.',
        hoursPerDay: 'Schermuren per dag',
        more: 'Meer keuzes',
        showTop: 'Rijen tonen',
        top: 'Eerste {count}',
    },
};
