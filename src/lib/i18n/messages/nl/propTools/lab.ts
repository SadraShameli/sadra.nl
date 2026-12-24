import { type propToolsLabMessages } from '~/lib/i18n/messages/en/propTools/lab';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsLabMessages: Translated<
    typeof propToolsLabMessages
> = {
    copyGroup: {
        confirmedTrigger: '{note} Bevestigde trigger: {triggers}.',
        triggerNotPriced:
            'Deze groepssimulatie rekent de bevestigde trigger van de firm op het totaal aan payouts niet mee: elk account blijft daarna payouts ontvangen, dus de payoutcijfers zijn optimistisch zodra de trigger een account live zou hebben gezet.',
        triggerSource: '{amount} (bron: {url}, opgehaald op {date})',
    },
    lab: {
        actualTradesPerDay: 'Werkelijke trades per dag',
        add: 'Scenario toevoegen',
        addSubmit: 'Toevoegen',
        chartDescription: '{accounts} accounts • {mode} • {dayStop}',
        column: {
            accounts: 'Accounts',
            allPass: 'P(alle)',
            allSurvive: 'P(alle overleven)',
            atLeastHalfPass: 'P(≥½)',
            atLeastHalfSurvive: 'P(≥½ overleeft)',
            atLeastOnePass: 'P(≥1)',
            atLeastOneSurvive: 'P(≥1 overleeft)',
            dayStop: 'Dagstop',
            expectedMonthly: 'E[$/mnd]',
            expectedMonthlyNoTransfer: 'E[$/mnd] zonder overgang',
            expectedPass: 'E[#geslaagd]',
            groups: 'Groepen',
            mcEvalPass: 'MC eval geslaagd',
            mcSurvive: 'MC overleefd',
            mode: 'Modus',
            risk: 'Risico $',
            rr: 'RR',
            sentLive: 'Live gezet',
            stopPoints: 'Stop ptn',
            theo: 'Theo',
            tradesPerDay: 'Tr/dag',
            winRate: 'Winst %',
        },
        correlation: {
            copy: 'Copy-trade',
            grouped: 'Groepssplit',
            independent: 'Onafhankelijk',
        },
        defaultName: {
            copyOf: '{label} kopie',
            frequencyScale: 'Meer trades',
            groupSplit: 'Groepssplit',
            new: 'Nieuw scenario',
            riskScale: 'Meer risico',
        },
        edit: 'Scenario bewerken',
        expectedMaxLossStreak: 'Verwachte langste verliesreeks',
        field: {
            accounts: 'Accounts',
            dayStop: 'Dagstopregel',
            groups: 'Groepen',
            instrument: 'Instrument',
            label: 'Naam van het scenario',
            mode: 'Modus',
            rewardToRisk: 'Reward:risk',
            riskPerTrade: 'Risico per trade ($)',
            stopPoints: 'Stop (punten)',
            tradesPerDay: 'Trades per dag',
            winRate: 'Winstpercentage (%)',
        },
        hazardInfo:
            'E[$/mnd] rekent die kans mee en laat de gesimuleerde payouts van elk account met een betaalde payout stoppen bij een overgang, terwijl E[$/mnd] zonder overgang hetzelfde scenario is met de kans op 0. Een overgezet account houdt zijn plek tot het einde van de funded horizon. Accounts met copy-trading gaan samen live. {concludingPayout}',
        hazardNote:
            'Kans op live-overgang van {percent} per betaalde payout (jouw aanname, geen regel van de firm).',
        hazardTitle: 'Kans op live-overgang',
        info: {
            copy: '<strong>Copy-trade</strong>: alle accounts delen dezelfde uitkomst, een verdeling met twee pieken.',
            grouped:
                '<strong>Groepssplit</strong>: accounts zijn verdeeld in onafhankelijke groepen. Verschillende tijdvensters worden hier net zo gemodelleerd als onafhankelijke groepen.',
            independent:
                '<strong>Onafhankelijk</strong>: elk account handelt volledig los van de andere.',
            intro: 'Vergelijk manieren van uitvoeren over meerdere accounts. Elke rij is een scenario met een eigen risicosizing, winstpercentage, frequentie en samenhang tussen accounts:',
            theory: 'Theo is de exacte slagingskans van een eenvoudige random walk met een vaste drawdown-ondergrens: elke trade wint RR keer het risico of verliest het risico, tot het saldo het winstdoel bereikt of zakt tot het startsaldo min de drawdown. Het is een {approximation}. Als de walk niet op te lossen is, toont de cel een streepje met een infoknop die zegt waarom. In de simulatie past de dagstop aan hoeveel trades er per dag worden genomen (stoppen na de eerste winst, na K verliezen of bij een doel in $). MC eval geslaagd, P(≥k) en E[#geslaagd] tellen accounts die voor de evaluatie zijn geslaagd; MC overleefd telt accounts die daarna ook het funded account nooit verloren. Het oordeel raadt alleen een scenario aan waarin in 50% van de runs minstens de helft van de accounts funded overleeft.',
        },
        lifetimeCapPooled:
            'De limiet van {plan} op payouts in totaal ({cap}) geldt per gebruiker; deze projectie telt de payouts van al je accounts samen voor die limiet, dus samen komen ze hier nooit boven {cap}.',
        noChart: 'Geen grafiek',
        noGroups: 'Groepen gelden alleen voor scenario’s met een groepssplit.',
        noStop: 'Dit scenario heeft geen stopafstand.',
        notSimulated:
            'Dit scenario is niet gesimuleerd; de melding boven de tabel zegt waarom.',
        remove: 'Verwijderen',
        removeDescription:
            'Het scenario en de resultaten verdwijnen uit het lab.',
        removeTitle: '“{label}” verwijderen?',
        reset: 'Resetten',
        save: 'Opslaan',
        title: 'Scenario’s',
        verdict:
            'Oordeel: <strong>{label}</strong> wint op verwacht netto per maand ({amount}).',
        verdictPass: 'P(≥{half} van {accounts} overleven funded) = {percent}.',
        verdictWarning:
            'Let op: P(≥½ overleeft funded) is maar {percent}, dus geen enkel scenario haalt de drempel van 50% overleven in funded.',
    },
    ladderLab: {
        aliasingDetail:
            'Dubbele ladders worden verwijderd, dus het raster blijft eerlijk, maar het extra bereik kost vooral rekentijd en levert weinig nieuwe strategieën op.',
        aliasingTitle:
            'Bij een hoogste rung boven {limit} komen ladders op deze cushion van {cushion} steeds vaker neer op dezelfde effectieve strategie.',
        apply: 'Toepassen',
        applyInfo:
            'Toepassen stelt de keuze voor een rung groter dan de ruimte ook in voor elke trade in de simulatie, eval en funded, niet alleen voor deze ladder.',
        applyInfoTitle: 'Wat Toepassen instelt',
        cancel: 'Annuleren',
        cancelled: 'Zoeken geannuleerd',
        cancelledByNavigation: 'Zoeken geannuleerd omdat je de pagina verliet',
        cancelledNotice:
            '{cancelled} na {completed} van {total} ladders. Start het zoeken opnieuw om het hele raster te beoordelen.',
        clear: 'Wissen',
        column: {
            contracts: 'Contracten bij stop',
            cost: '$ / funded',
            days: 'Dagen tot funded',
            ladder: 'Ladder',
            minStop: 'Min. stop',
            sum: 'Som',
        },
        contractsNote:
            'Contracten zijn alleen ter informatie: hele contracten bij jouw stop, naar beneden afgerond.',
        contractsPlaced: '{contracts} contracten, {risks} geplaatst',
        elapsed: '{completed}/{total} · {seconds}s bezig',
        elapsedWithRemaining:
            '{completed}/{total} · {seconds}s bezig · nog ~{remaining}s',
        emptyDescription:
            'Stel het raster hierboven in en start het zoeken om elke ladder te beoordelen op dagen tot funded, kosten per funded account en slagingspercentage.',
        emptyTitle: 'Nog niet gezocht',
        field: {
            lo: 'Laagste rung',
            max: 'Hoogste rung',
            sims: 'Simulaties per ladder',
            slots: 'Rungs',
            step: 'Stap',
        },
        frontier: 'Efficiënte frontier',
        ignored: {
            idleDays: 'de kans op een dag zonder trade van {percent}',
            maxAttempts: 'het max. aantal pogingen van {attempts}',
            reason: 'het {reason}',
            rebuyLag:
                'de wachttijd bij opnieuw kopen van {lag, plural, one {{days} dag} other {{days} dagen}}',
        },
        ignoredNote:
            'Het ladderlab negeert {settings}: {reasons}. De hoofdsimulatie past {count, plural, one {dit} other {ze}} nog wel toe.',
        info: 'Doorzoekt elke risicoladder binnen een dag op een raster en beoordeelt elke ladder op drie aparte assen: verwachte dagen tot funded, kosten per funded account en slagingspercentage van de eval. Ze hebben verschillende winnaars, dus alle drie worden getoond in plaats van samengevoegd tot één score. Ladders die op dezelfde effectieve strategie neerkomen, tellen één keer. Elke rung volgt de keuze voor een rung groter dan de ruimte:',
        inputsChanged:
            'De invoer is veranderd sinds deze run, dus Toepassen staat uit. Start het zoeken opnieuw om ladders op de huidige invoer te beoordelen.',
        limitApplied:
            'Elke rung is beperkt tot de contractlimiet van de eval voor {symbol} bij een stop van {stop} pt, net als in de simulatie.',
        limitNotApplied:
            'Contractlimieten worden niet toegepast: stel een instrument en een stop in bij de tradinginvoer om elke rung te beperken tot de contractlimiet van de eval.',
        noInstrument: 'Niet ingesteld',
        points: '{points} pt',
        progress: 'Voortgang van het zoeken naar ladders',
        ranked: 'Gesorteerde ladders ({count})',
        run: 'Zoeken starten',
        rungOutcome: '{label}: {outcome}',
        scored: '{scored} verschillende ladders beoordeeld uit een raster van {grid} ladders ({aliases} dubbele verwijderd) in {seconds} s.',
        standardErrors: 'Standaardfouten',
        standardErrorsInfo:
            'De ±-cijfers zijn één standaardfout aan Monte Carlo-ruis; rijen die minder dan ongeveer 2 SE van elkaar liggen zijn statistisch gelijk, dus verhoog het aantal simulaties per ladder om ze te onderscheiden.',
        star: {
            cost: 'De ster markeert de goedkoopste ladder per funded account, een benadering in de evalfase voor cash per cyclus.',
            speed: 'De ster markeert de snelste ladder tot funded, een benadering in de evalfase voor netto per maand.',
        },
        title: 'Ladderraster',
        unscorableAll:
            'Alle {scored} ladders slaagden in minder dan {floor} van de simulaties voor de eval, onder het minimum dat nodig is om een ladder te sorteren, dus er valt niets te sorteren. Controleer het winstpercentage, de R:R, de stop en het bereik van de rungs.',
        unscorableSome:
            '{unscorable} van {scored} ladders slaagden in minder dan {floor} van de simulaties voor de eval en tellen in geen enkele sortering mee.',
    },
};
