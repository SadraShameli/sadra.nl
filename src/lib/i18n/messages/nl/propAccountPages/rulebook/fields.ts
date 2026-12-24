import { type rulebookFieldMessages } from '~/lib/i18n/messages/en/propAccountPages/rulebook/fields';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRulebookFieldMessages: Translated<
    typeof rulebookFieldMessages
> = {
    alerts: {
        dayLossBankrollFraction: {
            hint: 'Waarschuw als één dag meer dan dit deel van je beschikbare bankroll verliest.',
            label: 'Waarschuwing bij groot dagverlies',
        },
        evalDaysRemainingWarning: {
            hint: 'Waarschuw als een eval nog dit aantal dagen of minder heeft.',
            label: 'Waarschuwing voor resterende evaldagen',
        },
        evalNearFloorDrawdownFraction: {
            hint: 'Waarschuw als de evalcushion onder dit deel van de drawdown komt.',
            label: 'Waarschuwing dicht bij de ondergrens in de eval',
        },
        firmProfitConcentrationCount: {
            hint: 'Waarschuw als dit aantal funded accounts met winst bij één firm zit. Geen enkele firm publiceert een drempel.',
            label: 'Waarschuwing voor concentratie bij één firm (accounts)',
        },
        firmProfitConcentrationShare: {
            hint: 'Waarschuw als één firm dit deel van je opneembare winst heeft. Geen enkele firm publiceert een drempel.',
            label: 'Waarschuwing voor concentratie bij één firm (aandeel)',
        },
        fundedNearFloorRiskMultiple: {
            hint: 'Waarschuw als de funded cushion onder dit aantal keer het funded risico komt.',
            label: 'Waarschuwing dicht bij de ondergrens in funded (x risico)',
        },
        payoutReadyLossFraction: {
            hint: 'Kritieke melding als een account dat klaar is voor een payout meer dan dit deel van het opneembare bedrag verliest.',
            label: 'Alarm bij daling van een account dat klaar is voor een payout',
        },
        payoutReadyRiskAboveRungCents: {
            hint: 'Waarschuw als een account dat klaar is voor een payout meer dan dit bedrag boven de gedocumenteerde rung riskeert.',
            label: 'Waarschuwing voor risico boven de rung bij een account dat klaar is voor een payout',
        },
    },
    bankroll: {
        accountsPerSession: {
            hint: 'Accounts die je in één sessie naast elkaar handelt, voor het netto per schermuur.',
            label: 'Accounts per sessie',
        },
        dailyAccountCapacity: {
            hint: 'Het hoogste aantal accounts dat je op een dag kunt handelen. Een copy group telt één keer.',
            label: 'Accounts die je per dag kunt handelen',
        },
        defaultRoundBudgetCents: {
            hint: 'Het budget waarmee een nieuwe ronde aankopen begint.',
            label: 'Standaardbudget per ronde',
        },
        lossRiskThreshold: {
            hint: 'De hoogste kans die je accepteert dat een batch pogingen minder terugbetaalt dan die heeft gekost. De maker van de video gebruikt 0,5% (de keuze van de maker van de video, geen standaardwaarde).',
            label: 'Drempel voor het verliesrisico',
        },
        objectiveSwitchCents: {
            hint: 'Onder deze beschikbare bankroll wordt het plan om hierna te kopen gerangschikt op het laagste verliesrisico. Evalrungs, funded risico en het hoofdadvies veranderen nooit.',
            label: 'Rangschikken op verliesrisico onder',
        },
        roundGapDays: {
            hint: 'Aankopen die dit aantal dagen uit elkaar liggen, worden als aparte rondes voorgesteld.',
            label: 'Dagen tussen rondes',
        },
        sessionHoursPerDay: {
            hint: 'Het aantal uren dat je op een dag handelt, voor het netto per schermuur.',
            label: 'Schermuren per dag',
        },
    },
    display: {
        nextPayoutHighlightDays: {
            hint: 'Een funded account waarvan de volgende payout binnen dit aantal kalenderdagen wordt verwacht, krijgt in de accountlijst de markering binnenkort. Ook moeten de meeste simulaties een payout halen.',
            label: 'Volgende payout als binnenkort markeren binnen (dagen)',
        },
    },
    eval: {
        generalDerivation: {
            escalation: {
                hint: 'Elke volgende rung is dit veelvoud van de vorige.',
                label: 'Verhoging per rung (x)',
            },
            firstRungFraction: {
                hint: 'Rung 1 riskeert dit deel van de cushion aan het begin van de dag.',
                label: 'Eerste rung',
            },
        },
        maxRiskDailyCapMultiple: {
            hint: 'Alleen bij maximaal risico: de daily profit cap is dit veelvoud van het risico. Moet minstens de rr zijn.',
            label: 'Factor voor de daily profit cap (x risico)',
        },
        mffSearchFractions: {
            hint: 'Alleen voor de ladder uit de MFF-zoekopdracht: de rungs als deel van de cushion, gescheiden door puntkomma’s en samen 1.',
            label: 'Rungdelen uit de MFF-zoekopdracht',
        },
        roundingStepCents: {
            hint: 'Rungs worden naar beneden afgerond op deze stap.',
            label: 'Afrondingsstap voor rungs',
        },
    },
    execution: {
        maxTradesPerWindow: {
            hint: 'Trades per handelsvenster per account.',
            label: 'Max. trades per venster',
        },
    },
    funded: {
        riskCents: {
            hint: 'Vast risico per funded trade, geen percentage van de cushion.',
            label: 'Funded risico per trade',
        },
        stopRule: {
            k: {
                hint: 'Stop de funded dag na dit aantal verliezen.',
                label: 'Verliezen tot je stopt',
            },
            targetCents: {
                hint: 'Stop de funded dag zodra die zoveel winst heeft.',
                label: 'Winstdoel per dag',
            },
        },
        takeProfitCents: {
            hint: 'Take profit per funded trade.',
            label: 'Funded take profit',
        },
        tradesPerDayMax: {
            hint: 'Het hoogste aantal funded trades op één dag.',
            label: 'Funded trades per dag',
        },
    },
    live: {
        cushionPercent: {
            postLock: {
                hint: 'Live risico als deel van de cushion zodra de drawdown vastzit.',
                label: 'Live risico na vastzetten',
            },
            preLock: {
                hint: 'Live risico als deel van de cushion voordat de drawdown vastzit.',
                label: 'Live risico voor vastzetten',
            },
        },
    },
    payout: {
        requestCents: {
            hint: 'De payout die je aanvraagt. Een hoger minimum van de firm gaat voor.',
            label: 'Payout-aanvraag',
        },
        retainedCushionCents: {
            hint: 'De cushion die na elke payout overblijft. Minstens {minimum}, tenzij de uitzondering hieronder aanstaat.',
            label: 'Behouden cushion',
        },
    },
    plausibility: {
        strongMaxExpectancyR: {
            hint: 'Een expectancy per trade tot deze waarde heet sterk; daarboven onaannemelijk. 70% bij 1:1 is 0,4R.',
            label: 'Sterke edge tot (R per trade)',
        },
        typicalMaxExpectancyR: {
            hint: 'Een expectancy per trade tot deze waarde heet normaal. 40% bij 1:2 is 0,2R.',
            label: 'Normale edge tot (R per trade)',
        },
    },
    review: {
        fundedStaleDays: {
            hint: 'Funded advies is verouderd na dit aantal dagen zonder snapshot.',
            label: 'Funded snapshot verouderd na (dagen)',
        },
        monthlyPayoutTargetCents: {
            hint: 'Wordt als doellijn getekend in het maandoverzicht.',
            label: 'Payoutdoel per maand',
        },
        targetMonthlyMultiple: {
            hint: 'De payouts per maand gedeeld door de uitgaven per maand waar je naar streeft.',
            label: 'Doel voor de maandelijkse multiple (x uitgaven)',
        },
    },
    samples: {
        minClosedRounds: {
            hint: 'Gesloten aankooprondes voordat resultaten van rondes voldoende data heten.',
            label: 'Gesloten rondes voor een betrouwbaar cijfer',
        },
        minEndedAccounts: {
            hint: 'Beëindigde accounts voordat de multiple van een aankoopcohort voldoende data heet. Leeg gebruikt de drempel voor funded accounts.',
            label: 'Beëindigde accounts voor een betrouwbaar cijfer',
        },
        minEvalAttempts: {
            hint: 'Beëindigde evalpogingen voordat het slagingspercentage voldoende data heet. De maker van de video gebruikt 50 (de keuze van de maker van de video, geen standaardwaarde).',
            label: 'Evalpogingen voor een betrouwbaar cijfer',
        },
        minFundedAccounts: {
            hint: 'Funded accounts voordat het payoutpercentage voldoende data heet. De maker van de video gebruikt 50 (de keuze van de maker van de video, geen standaardwaarde).',
            label: 'Funded accounts voor een betrouwbaar cijfer',
        },
        minTrades: {
            hint: 'Trades in je journal voordat het gemeten winstpercentage voldoende data heet.',
            label: 'Trades voor een betrouwbaar cijfer',
        },
    },
    strategy: {
        rr: {
            hint: 'De reward to risk van elke trade.',
            label: 'Reward to risk (rr)',
        },
        tradesPerDayMax: {
            hint: 'Het hoogste aantal trades op één dag, en het hoogste aantal rungs van de evalladder.',
            label: 'Trades per dag',
        },
        winrate: {
            hint: 'Je winstpercentage.',
            label: 'Winstpercentage',
        },
    },
};
