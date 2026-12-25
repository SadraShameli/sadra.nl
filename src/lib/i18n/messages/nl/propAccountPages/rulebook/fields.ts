import { type rulebookFieldMessages } from '~/lib/i18n/messages/en/propAccountPages/rulebook/fields';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRulebookFieldMessages: Translated<
    typeof rulebookFieldMessages
> = {
    alerts: {
        dayLossBankrollFraction: {
            hint: 'Waarschuwt als je op één dag meer dan dit deel van je bankroll verliest.',
            label: 'Groot verlies op een dag',
        },
        evalDaysRemainingWarning: {
            hint: 'Waarschuwt als een eval nog zoveel dagen of minder heeft.',
            label: 'Weinig evaldagen over (dagen)',
        },
        evalNearFloorDrawdownFraction: {
            hint: 'Waarschuwt als er minder dan dit deel van de evaldrawdown over is.',
            label: 'Eval bijna verloren',
        },
        firmProfitConcentrationCount: {
            hint: 'Waarschuwt als zoveel funded accounts met winst bij één firm zitten.',
            label: 'Veel accounts bij één firm',
        },
        firmProfitConcentrationShare: {
            hint: 'Waarschuwt als één firm dit deel heeft van de winst die je kunt opnemen.',
            label: 'Veel winst bij één firm',
        },
        fundedNearFloorRiskMultiple: {
            hint: 'Waarschuwt als een funded account minder verliezen dan dit overleeft.',
            label: 'Funded account bijna verloren (verliezen)',
        },
        payoutReadyLossFraction: {
            hint: 'Waarschuwt als een account dat klaar is voor een payout meer dan dit deel daarvan verliest.',
            label: 'Een payout verliezen die klaarstond',
        },
        payoutReadyRiskAboveRungCents: {
            hint: 'Waarschuwt als je zoveel meer dan je regels riskeert op een account dat klaar is voor een payout.',
            label: 'Te veel risico voor een payout',
        },
    },
    bankroll: {
        accountsPerSession: {
            hint: 'Gebruikt voor het netto per schermuur.',
            label: 'Accounts tegelijk',
        },
        dailyAccountCapacity: {
            hint: 'Een copy group telt één keer.',
            label: 'Accounts die je per dag kunt handelen',
        },
        defaultRoundBudgetCents: {
            hint: 'Een nieuwe ronde begint met dit budget.',
            label: 'Budget per ronde',
        },
        lossRiskThreshold: {
            hint: 'De hoogste kans die je accepteert dat je pogingen minder opleveren dan ze kosten. Voorbeeld: 0,5%.',
            label: 'Geaccepteerde kans op verlies',
        },
        objectiveSwitchCents: {
            hint: 'Onder deze bankroll staan plannen met de laagste kans op verlies bovenaan.',
            label: 'Veiligste plannen eerst onder',
        },
        roundGapDays: {
            hint: 'Accounts die je met zoveel dagen ertussen koopt, horen bij verschillende rondes.',
            label: 'Dagen tussen rondes',
        },
        sessionHoursPerDay: {
            hint: 'Gebruikt voor het netto per schermuur.',
            label: 'Schermuren per dag',
        },
    },
    display: {
        nextPayoutHighlightDays: {
            hint: 'Accounts waarvan binnen zoveel dagen een payout wordt verwacht, krijgen de markering “binnenkort”.',
            label: 'Payout “binnenkort” binnen (dagen)',
        },
    },
    eval: {
        generalDerivation: {
            escalation: {
                hint: 'Elk volgend risico is zoveel keer het vorige.',
                label: 'Verhoging per stap (×)',
            },
            firstRungFraction: {
                hint: 'De eerste trade van de dag riskeert dit deel van de buffer.',
                label: 'Eerste stap',
            },
        },
        maxRiskDailyCapMultiple: {
            hint: 'Je stopt voor de dag bij zoveel keer je risico. Minstens gelijk aan je opbrengst/risico.',
            label: 'Stoppen voor de dag bij een winst van (× risico)',
        },
        mffSearchFractions: {
            hint: 'Delen van de buffer met puntkomma’s ertussen, samen 100%. Alleen gebruikt bij de vaste stappen van MFF Rapid.',
            label: 'Risico per stap (MFF Rapid)',
        },
        roundingStepCents: {
            hint: 'Risico’s worden naar beneden afgerond op een veelvoud van dit bedrag.',
            label: 'Afronden op',
        },
    },
    execution: {
        maxTradesPerWindow: {
            hint: 'Per account.',
            label: 'Trades per tijdvak, hoogstens',
        },
    },
    funded: {
        riskCents: {
            hint: 'Een vast bedrag, geen deel van de buffer.',
            label: 'Risico per trade',
        },
        stopRule: {
            k: {
                hint: 'Je stopt voor de dag na zoveel verliezen.',
                label: 'Verliezen tot je stopt',
            },
            targetCents: {
                hint: 'Je stopt voor de dag bij deze winst.',
                label: 'Winst om te stoppen',
            },
        },
        takeProfitCents: {
            hint: 'Wat je op een winnende trade wint.',
            label: 'Take profit per trade',
        },
        tradesPerDayMax: {
            hint: 'Het hoogste aantal trades op één dag.',
            label: 'Trades per dag',
        },
    },
    live: {
        cushionPercent: {
            postLock: {
                hint: 'Deel van de buffer per trade, zodra de drawdownlimiet blijft staan.',
                label: 'Risico bij een vaste drawdown',
            },
            preLock: {
                hint: 'Deel van de buffer per trade, zolang de drawdownlimiet nog meestijgt.',
                label: 'Risico bij een meestijgende drawdown',
            },
        },
    },
    payout: {
        requestCents: {
            hint: 'Is het minimum van de firm hoger, dan geldt dat bedrag.',
            label: 'Bedrag per payout',
        },
        retainedCushionCents: {
            hint: 'Wat na een payout in het account blijft. Minstens {minimum}, tenzij je minder toestaat.',
            label: 'Buffer die je houdt',
        },
    },
    plausibility: {
        strongMaxExpectancyR: {
            hint: 'Tot dit resultaat per trade is sterk, daarboven is te mooi om waar te zijn. 70% winst bij 1:1 is 0,4R.',
            label: 'Sterk tot (R per trade)',
        },
        typicalMaxExpectancyR: {
            hint: 'Tot dit resultaat per trade is normaal. 40% winst bij 2:1 is 0,2R.',
            label: 'Normaal tot (R per trade)',
        },
    },
    review: {
        fundedStaleDays: {
            hint: 'Na zoveel dagen heb je een nieuw saldo nodig voor advies.',
            label: 'Saldo te oud na (dagen)',
        },
        monthlyPayoutTargetCents: {
            hint: 'Staat als lijn in de maandgrafiek.',
            label: 'Payouts per maand',
        },
        targetMonthlyMultiple: {
            hint: 'Payouts gedeeld door uitgaven. 3 betekent dat je drie keer terugkrijgt wat je uitgeeft.',
            label: 'Rendement per maand (× uitgaven)',
        },
    },
    samples: {
        minClosedRounds: {
            hint: 'Met minder rondes kan het resultaat geluk zijn.',
            label: 'Gesloten rondes',
        },
        minEndedAccounts: {
            hint: 'Met minder accounts kan het resultaat geluk zijn. Leeg gebruikt het aantal funded accounts.',
            label: 'Beëindigde accounts',
        },
        minEvalAttempts: {
            hint: 'Met minder evals kan je slagingspercentage geluk zijn. Voorbeeld: 50.',
            label: 'Evalpogingen',
        },
        minFundedAccounts: {
            hint: 'Met minder accounts kunnen je payouts geluk zijn. Voorbeeld: 50.',
            label: 'Funded accounts',
        },
        minTrades: {
            hint: 'Met minder trades kan je winstpercentage geluk zijn.',
            label: 'Trades in je journal',
        },
    },
    strategy: {
        rr: {
            hint: 'Bij 2 win je twee keer zoveel als je riskeert.',
            label: 'Opbrengst/risico',
        },
        tradesPerDayMax: {
            hint: 'Het hoogste aantal trades op één dag, en het hoogste aantal stappen van een ladder.',
            label: 'Trades per dag',
        },
        winrate: {
            hint: 'Hoeveel van je trades je wint.',
            label: 'Winstpercentage',
        },
    },
};
