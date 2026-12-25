import { type propToolsLabMessages } from '~/lib/i18n/messages/en/propTools/lab';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsLabMessages: Translated<
    typeof propToolsLabMessages
> = {
    copyGroup: {
        confirmedTrigger: '{note} De firm zet accounts live bij: {triggers}.',
        triggerNotPriced:
            'De firm zet een account live na een totaalbedrag aan payouts. De simulatie gaat daarna door, dus de payouts zijn dan te hoog.',
        triggerSource: '{amount} ({url}, {date})',
    },
    lab: {
        actualTradesPerDay: 'Trades per dag in de simulatie',
        add: 'Scenario toevoegen',
        addSubmit: 'Scenario toevoegen',
        chartDescription:
            '{accounts, select, 1 {1 account} other {{accounts} accounts}} · {mode} · {dayStop}',
        column: {
            accounts: 'Accounts',
            allPass: 'Alle slagen',
            allSurvive: 'Alle blijven funded',
            atLeastHalfPass: 'Minstens de helft slaagt',
            atLeastHalfSurvive: 'Minstens de helft blijft funded',
            atLeastOnePass: 'Minstens één slaagt',
            atLeastOneSurvive: 'Minstens één blijft funded',
            dayStop: 'Stoppen voor de dag',
            expectedMonthly: 'Verwacht per maand',
            expectedMonthlyNoTransfer: 'Verwacht per maand, nooit live',
            expectedPass: 'Accounts die slagen',
            groups: 'Groepen',
            mcEvalPass: 'Kans om te slagen',
            mcSurvive: 'Kans om funded te blijven',
            mode: 'Hoe accounts handelen',
            risk: 'Risico ($)',
            rr: 'Opbrengst/risico',
            sentLive: 'Gaan live',
            stopPoints: 'Stop (punten)',
            theo: 'Kans in theorie',
            tradesPerDay: 'Trades per dag',
            winRate: 'Winstpercentage',
        },
        correlation: {
            copy: 'Gekopieerd',
            grouped: 'In groepen',
            independent: 'Los van elkaar',
        },
        defaultName: {
            copyOf: '{label} (kopie)',
            frequencyScale: 'Meer trades',
            groupSplit: 'In groepen',
            new: 'Mijn scenario',
            riskScale: 'Meer risico',
        },
        edit: 'Scenario bewerken',
        expectedMaxLossStreak: 'Meeste verliezen op rij',
        field: {
            accounts: 'Accounts',
            dayStop: 'Stoppen voor de dag',
            groups: 'Groepen',
            instrument: 'Instrument',
            label: 'Naam van het scenario',
            mode: 'Hoe accounts handelen',
            rewardToRisk: 'Opbrengst/risico',
            riskPerTrade: 'Risico per trade ($)',
            stopPoints: 'Stop (punten)',
            tradesPerDay: 'Trades per dag',
            winRate: 'Winstpercentage (%)',
        },
        hazardInfo:
            '“Verwacht per maand” telt de kans mee dat een account live gaat en hier niets meer uitbetaalt. “Nooit live” laat die weg. {concludingPayout}',
        hazardNote:
            'Kans om live te gaan na een payout: {percent} (je eigen schatting).',
        hazardTitle: 'Kans om live te gaan',
        info: {
            copy: '<strong>Gekopieerd</strong>: alle accounts nemen dezelfde trades en winnen of verliezen samen.',
            grouped:
                '<strong>In groepen</strong>: accounts zijn binnen een groep gekopieerd en de groepen staan los van elkaar.',
            independent:
                '<strong>Los van elkaar</strong>: elk account neemt zijn eigen trades.',
            intro: 'Vergelijk manieren om met meerdere accounts te handelen.',
            theory: '“Kans in theorie” is een {approximation}.',
        },
        lifetimeCapPooled:
            '{plan} betaalt je in totaal hoogstens {cap} uit, over al je accounts samen.',
        noChart: 'Geen grafiek',
        noGroups: 'Alleen voor accounts in groepen.',
        noStop: 'Dit scenario heeft geen stopafstand.',
        notSimulated: 'Niet berekend. De melding boven de tabel zegt waarom.',
        remove: 'Verwijderen',
        removeDescription: 'Het scenario en de resultaten worden verwijderd.',
        removeTitle: '“{label}” verwijderen?',
        reset: 'Resetten',
        save: 'Opslaan',
        title: 'Scenario’s',
        verdict:
            '<strong>{label}</strong> {kind, select, loses {verliest het minst} other {levert het meeste op}}{scope, select, funded { van de scenario’s waarin meestal de helft van je accounts funded blijft} other {}}: {amount} per maand.',
        verdictPass:
            'In {percent} van de simulaties is minstens de helft van je accounts geslaagd en nog funded.',
        verdictWarning:
            'In {percent} van de simulaties is minder dan de helft van je accounts geslaagd en nog funded.',
    },
    ladderLab: {
        aliasingDetail:
            'Je kunt het hoogste risico verlagen om sneller te zoeken.',
        aliasingTitle:
            'Boven {limit} komen veel ladders op hetzelfde neer bij een buffer van {cushion}.',
        apply: 'Gebruiken',
        applyInfo:
            'Je keuze voor een te groot risico geldt dan ook voor funded trades.',
        applyInfoTitle: 'Wat dit verandert',
        cancel: 'Annuleren',
        cancelled: 'Zoeken gestopt',
        cancelledByNavigation: 'Zoeken gestopt omdat je de pagina verliet',
        cancelledNotice:
            '{cancelled} na {completed} van {total} ladders. Start het zoeken opnieuw om ze allemaal te zien.',
        clear: 'Wissen',
        column: {
            contracts: 'Contracten',
            cost: 'Kosten per funded account',
            days: 'Dagen tot funded',
            ladder: 'Ladder',
            minStop: 'Kleinste stop',
            sum: 'Totaal',
        },
        contractsNote: 'Hele contracten bij jouw stop, naar beneden afgerond.',
        contractsPlaced: '{contracts} contracten, {risks} risico',
        elapsed: '{completed} van {total} · {seconds} s',
        elapsedWithRemaining:
            '{completed} van {total} · {seconds} s · nog ongeveer {remaining} s',
        emptyDescription:
            'Start het zoeken om ladders te vergelijken op snelheid, kosten en kans om te slagen.',
        emptyTitle: 'Nog niet gezocht',
        field: {
            lo: 'Laagste risico ($)',
            max: 'Hoogste risico ($)',
            sims: 'Simulaties per ladder',
            slots: 'Trades in de ladder',
            step: 'Verschil tussen risico’s ($)',
        },
        frontier: 'Beste ladders',
        ignored: {
            idleDays: 'de kans van {percent} op een dag zonder trade',
            maxAttempts: 'het maximum van {attempts} pogingen',
            reason: 'het {reason}',
            rebuyLag:
                'de {lag, plural, one {{days} dag} other {{days} dagen}} tot een nieuwe koop',
        },
        ignoredNote:
            'Hier niet gebruikt: {settings}. {reasons}. De andere pagina’s gebruiken dit wel.',
        info: 'Een ladder is een vast rijtje risico’s voor één dag, zoals $ 200, $ 300, $ 450. Deze pagina probeert veel ladders en toont hoe snel, hoe goedkoop en hoe vaak elke ladder slaagt. Als het volgende risico te groot is:',
        inputsChanged:
            'Je invoer is veranderd. Start het zoeken opnieuw voordat je een ladder gebruikt.',
        limitApplied:
            'Elk risico blijft binnen de contractlimiet voor {symbol} met een stop van {stop} punten.',
        limitNotApplied:
            'De contractlimiet wordt niet gebruikt. Stel daarvoor een instrument en een stop in onder “Invoer aanpassen”. Het instrument hier laat alleen zien hoeveel contracten elk risico nodig heeft.',
        noInstrument: 'Niet ingesteld',
        points: '{points} punten',
        progress: 'Voortgang van het zoeken',
        ranked: 'Ladders ({count})',
        run: 'Zoeken starten',
        rungOutcome: '{label}: {outcome}',
        scored: '{scored} ladders vergeleken van de {grid} in {seconds} s; {aliases} waren gelijk aan een andere.',
        standardErrors: 'Wat ± betekent',
        standardErrorsInfo:
            'Het echte cijfer ligt waarschijnlijk binnen deze marge. Twee ladders die dichter bij elkaar liggen, zijn even goed.',
        star: {
            cost: 'De ster staat bij de goedkoopste ladder per funded account.',
            speed: 'De ster staat bij de snelste ladder naar een funded account.',
        },
        title: 'Ladders zoeken',
        unscorableAll:
            'Alle {scored} ladders halen de eval in minder dan {floor} van de simulaties. Controleer je winstpercentage, opbrengst/risico, stop en risico’s.',
        unscorableSome:
            '{unscorable} van {scored} ladders halen de eval in minder dan {floor} van de simulaties en zijn weggelaten.',
    },
};
