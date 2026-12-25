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
        add: 'Scenario toevoegen',
        addSubmit: 'Scenario toevoegen',
        column: {
            accounts: 'Accounts',
            allPass: 'Alle halen de eval',
            allSurvive: 'Alle blijven funded',
            anyLost: 'Minstens één verloren',
            atLeastHalfPass: 'Minstens de helft haalt de eval',
            atLeastHalfSurvive: 'Minstens de helft blijft funded',
            atLeastOnePass: 'Minstens één haalt de eval',
            atLeastOneSurvive: 'Minstens één blijft funded',
            dayStop: 'Stoppen voor de dag',
            expectedMonthly: 'Verwacht per maand',
            expectedMonthlyNoTransfer: 'Verwacht per maand, nooit live',
            expectedPass: 'Accounts die de eval halen',
            groups: 'Groepen',
            maxLossStreak: 'Meeste verliezen op rij',
            mcEvalPass: 'Kans eval halen',
            mcSurvive: 'Kans funded blijven',
            mode: 'Hoe accounts handelen',
            risk: 'Risico per trade',
            rr: 'Opbrengst/risico',
            sentLive: 'Gaan live',
            simulatedTrades: 'Trades per dag, gesimuleerd',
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
        info: 'Vergelijkt manieren om met meerdere accounts te handelen. “Kans in theorie” (onder Kolommen) is een {approximation}.',
        lifetimeCapPooled:
            '{plan} betaalt je in totaal hoogstens {cap} uit, over al je accounts samen.',
        modeHint: {
            copy: 'Alle accounts nemen dezelfde trades en winnen of verliezen samen.',
            grouped:
                'Gekopieerd binnen een groep; de groepen handelen los van elkaar.',
            independent: 'Elk account neemt zijn eigen trades.',
        },
        noGroups: 'Alleen voor accounts in groepen.',
        noStop: 'Dit scenario heeft geen stopafstand.',
        notSimulated: 'Niet berekend. De melding boven de tabel zegt waarom.',
        oneOutcome:
            'Deze accounts halen of verliezen de eval samen, dus dit is gelijk aan de kans van één account.',
        remove: 'Verwijderen',
        removeDescription: 'Het scenario en de resultaten worden verwijderd.',
        removeTitle: '“{label}” verwijderen?',
        reset: 'Resetten',
        save: 'Opslaan',
        settings: {
            accounts: '{count, plural, one {# account} other {# accounts}}',
            risk: '{amount} risico',
            trades: '{count, plural, one {# trade} other {# trades}} per dag',
        },
        title: 'Scenario’s',
        verdict:
            '<strong>{label}</strong> {kind, select, loses {verliest het minst} other {levert het meeste op}}{scope, select, funded { van de scenario’s waarin meestal de helft van je accounts funded blijft} other {}}: {amount} per maand.',
        verdictPass:
            'In {percent} van de simulaties haalt minstens de helft van je accounts de eval en blijft funded.',
        verdictWarning:
            'In {percent} van de simulaties haalt minder dan de helft van je accounts de eval en blijft funded.',
    },
    ladderLab: {
        aliasing:
            'Boven {limit} komen veel ladders op hetzelfde neer, omdat je niet meer dan {cushion} mag verliezen. Met een lager hoogste risico gaat het berekenen sneller.',
        andMore: 'en nog {count, number}',
        apply: 'Deze ladder gebruiken',
        applyInfo:
            'Je keuze voor een te groot risico geldt dan ook voor funded trades.',
        cancel: 'Annuleren',
        cancelled: 'Gestopt',
        cancelledByNavigation: 'Gestopt omdat je de pagina verliet',
        cancelledNotice:
            '{cancelled} na {completed} van {total} ladders. Bereken opnieuw om de resultaten te zien.',
        cheapest: 'Goedkoopst',
        clear: 'Niet meer gebruiken',
        column: {
            contracts: 'Contracten',
            cost: 'Kosten per funded account',
            days: 'Dagen tot funded',
            ladder: 'Ladder',
            minStop: 'Kleinste stop',
            sum: 'Totaal',
            use: 'Keuze',
        },
        contractsPlaced: '{contracts} contracten, {risks} risico',
        elapsed: '{completed} van {total} ladders berekend',
        elapsedWithRemaining:
            '{completed} van {total} ladders berekend · nog ongeveer {remaining} s',
        empty: 'Nog geen resultaat.',
        fastest: 'Snelst',
        field: {
            lo: 'Laagste risico ($)',
            max: 'Hoogste risico ($)',
            rungSizing: 'Als een risico te groot is',
            sims: 'Simulaties per ladder',
            slots: 'Trades in de ladder',
            step: 'Stap tussen risico’s ($)',
        },
        fieldError: {
            amount: 'Vul een heel bedrag boven $ 0 in.',
            belowLowest: 'Vul {lowest} of meer in, het laagste risico.',
            tooMany: 'Dat zijn meer dan {max} ladders. Vul minder trades in.',
        },
        frontier: 'Snelheid tegenover kosten',
        frontierNote:
            'Alleen de ladders waarvan geen andere zowel sneller als goedkoper is.',
        ignored: {
            idleDays: 'de kans van {percent} op een dag zonder trade',
            maxAttempts: 'het maximum van {attempts} pogingen',
            reason: 'het {reason}',
            rebuyLag:
                'de {lag, plural, one {{days} dag} other {{days} dagen}} tot een nieuwe koop',
        },
        ignoredNote:
            'Hier niet gebruikt: {settings}. {reasons}. De andere pagina’s gebruiken dit wel.',
        info: 'Een ladder is een vast rijtje risico’s voor één dag, zoals $ 200, $ 300, $ 450. Deze pagina probeert veel ladders en toont hoe snel, hoe goedkoop en hoe vaak elke ladder slaagt.',
        inputsChanged:
            'Je invoer is veranderd. Bereken opnieuw voordat je een ladder gebruikt.',
        instrumentInfo:
            'Laat alleen zien hoeveel hele contracten elk risico bij je stop betaalt, naar beneden afgerond. Het verandert het resultaat niet.',
        limitApplied:
            'Elk risico blijft binnen de contractlimiet voor {symbol} met een stop van {stop} punten.',
        limitNeedsStop:
            'De contractlimiet wordt niet gebruikt: de stop ontbreekt. Stel er een in onder “Invoer aanpassen”.',
        limitNotApplied:
            'De contractlimiet wordt niet gebruikt: daarvoor zijn een instrument en een stop nodig onder “Invoer aanpassen”. De keuze hierboven toont alleen contracten.',
        noInstrument: 'Niet ingesteld',
        noLadders: 'Geen ladders gevonden voor je zoekopdracht.',
        points: '{points} punten',
        progress: 'Voortgang',
        ranked: 'Beste ladders',
        rankedNote:
            'De beste op snelheid, kosten en kans om de eval te halen. Ladders met hetzelfde resultaat delen een rij.',
        run: 'Ladders berekenen',
        rungOutcome: '{label}: {outcome}',
        sameResult:
            '{count, plural, one {# andere, zelfde resultaat} other {# andere, zelfde resultaat}}',
        sameResultTitle: 'Zelfde resultaat',
        scored: '{scored} ladders berekend in {seconds} s.',
        searchLadders: 'Ladders zoeken',
        showResults: 'Naar de resultaten',
        standardErrorsInfo:
            '± is de marge van de simulatie. Het echte cijfer ligt waarschijnlijk binnen deze marge. Twee ladders die dichter bij elkaar liggen, zijn even goed.',
        title: 'Ladders vergelijken',
        unscorableAll:
            '{scored, plural, one {De enige ladder haalt} other {Alle # ladders halen}} de eval in minder dan {floor} van de simulaties. Controleer je winstpercentage, opbrengst/risico, stop en risico’s.',
        unscorableSome:
            '{unscorable, plural, one {# van {scored} ladders haalt de eval in minder dan {floor} van de simulaties en is weggelaten.} other {# van {scored} ladders halen de eval in minder dan {floor} van de simulaties en zijn weggelaten.}}',
    },
};
