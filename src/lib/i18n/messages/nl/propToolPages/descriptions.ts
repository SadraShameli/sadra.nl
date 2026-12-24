import { type descriptionMessages } from '~/lib/i18n/messages/en/propToolPages/descriptions';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchDescriptionMessages: Translated<typeof descriptionMessages> =
    {
        inputHint: {
            maxEvalDays:
                'Een poging die deze limiet raakt, is een mislukte poging: ze wordt opnieuw gedaan zolang er pogingen over zijn, en een simulatie telt pas als time-out als de laatste poging door de tijd heen raakt',
        },
        kpi: {
            avgDaysToPass:
                'Gemiddeld aantal handelsdagen tot het doel, over de geslaagde simulaties. Mislukte evals tellen niet mee.',
            breakEven:
                'De winst op het funded account die nodig is om alle uitgaven aan evals, activaties en resets terug te verdienen. Daaronder sta je netto in de min.',
            breakevenPassRate:
                'Kosten per poging gedeeld door de funded waarde: het slagingspercentage waarbij een poging precies break-even draait. Daaronder is de EV per poging negatief, daarboven positief.',
            bustBeforePassing:
                'Kans dat je de drawdown-regel overtreedt voordat je het winstdoel haalt. Hetzelfde getal als het percentage verloren accounts, maar gezien als het risico dat je neemt.',
            daysToPass:
                'Verdeling van het aantal handelsdagen tot het winstdoel, over de geslaagde simulaties. Smaller = constante timing, breder = sommige simulaties ploeteren vele dagen door.',
            evalPass:
                'Aandeel van de simulaties dat het winstdoel haalde en slaagde voor de evaluatie zonder de drawdown of daily loss limit te overtreden en zonder door de toegestane evaldagen heen te raken, of het funded account later nu verloren ging of niet.',
            evPerAttempt:
                'Verwachte waarde van één poging: slagingskans × funded waarde over de funded horizon, min de kosten per poging (alle kosten van de poging, inclusief de activatie als je slaagt). Netto per simulatie zonder credit, gedeeld door het aantal pogingen per simulatie. Houdt geen rekening met hoelang een poging duurt en is dus niet het doel waarop wordt gesorteerd; dat is het verwachte netto per maand.',
            expectancy:
                'Verwachte winst per trade. Positief = je systeem heeft een statistische edge. = winstpercentage × gemiddelde winst − verliespercentage × gemiddeld verlies.',
            expectedAttempts:
                'Gemiddeld aantal evaluatiecycli tot je slaagt (of je maximale aantal pogingen op is). Hoger = meer resets betaald.',
            expectedSpend:
                'Gemiddelde totale uitgaven in $ over alle pogingen, inclusief resets. Reserveer het P90-bedrag om er 90% zeker van te zijn dat je er niet overheen gaat.',
            finalBalance:
                'Verdeling van de accountsaldi aan het eind van elke simulatie. Het waarschijnlijkste bereik naast de uitschieters.',
            firstPayout:
                'Kalenderdag van de eerste toegestane payout, geteld vanaf de start van de eerste evalpoging en gemiddeld over elke simulatie die een payout kreeg, inclusief accounts die later verloren gingen. De minimale wachttijd en de veiligheidsbuffer van de firm moeten gehaald zijn.',
            fundedSurvival:
                'Aandeel van de simulaties dat slaagde voor de evaluatie en het funded account binnen de funded horizon nooit verloor. Een overtreding die is hersteld met een funded reset waarvoor je hebt gekozen, telt niet als verloren. Gelijk aan het slagingspercentage van de eval min het percentage verloren funded accounts: die twee verschillen het meest bij firms waarvan de funded regels strenger zijn dan de evalregels.',
            maxDrawdown:
                'Grootste daling in $ van piek naar dal binnen het verloop van één simulatie. P95 = de drawdown die je in 1 van de 20 pogingen kunt verwachten.',
            maxLosingStreak:
                'Langste reeks verliestrades achter elkaar in de simulaties. P95 = de slechtste reeks die je in 1 van de 20 evaluatiepogingen ziet.',
            monthlyNet:
                'Verwachte winst in $ per maand na alle kosten, gemiddeld over elke simulatie, of die nu slaagde, verloren ging of door de tijd heen raakte, plus een horizoncredit: één extra payout-aanvraag voor elk account dat aan het eind van de funded horizon nog open is, na aftrek van de winstverdeling en de kosten van de payoutmethode, en net als een echte aanvraag beperkt door de stap van de payoutladder, de aanvraaggrootte, het winstaandeel en de aanvraaglimieten, en alleen bij plannen zonder payoutladder en zonder winstaandeel ook door de winstpot voor payouts van het plan (de winst sinds funding, een funded reset of de laatste payout, of de hele accountwinst bij plannen die uit accountwinst betalen). Het credit is $\u{A0}0 als die limieten niets overlaten om aan te vragen (bijvoorbeeld bij een lege winstpot voor payouts, of, bij een plan waarvan de ladder een onbetaalbare stap weigert, bij een stap boven wat het account kan opnemen: het opneembare saldo, of het winstaandeel als dat lager is), zodra een limiet op payouts in totaal is bereikt of zodra de payoutladder op is; de eisen voor de payoutdag, kwalificerende dagen, consistency, minimale winst en minimale aanvraag worden niet op het credit toegepast, omdat doorhandelen die zou halen. = (gemiddeld netto + gemiddeld horizoncredit) per account × {days} ÷ gemiddelde duur van een simulatie in handelsdagen, van de eerste evaldag tot het eind van de simulatie (inclusief de live dagen na een live-overgang, als er een kans op live-overgang is ingesteld), plus de wachttijd bij opnieuw kopen keer het gemiddelde aantal pogingen per simulatie als het formulier een wachttijd boven 0 instelt (bij 0, de standaard, alleen de duur), keer het aantal gekopieerde accounts als het formulier er meer dan één instelt.',
            payoutProbabilityGivenFunded:
                'Aandeel van de funded accounts in de run dat minstens één payout krijgt, gegeven dat het funded werd. Verschilt van funded overleven: een account kan de funded horizon overleven zonder ooit in aanmerking te komen voor een payout.',
            payoutsPerFundedAccount:
                'Gemiddeld aantal payouts per funded account over de funded horizon, waarbij accounts die nooit uitbetaalden als nul tellen. Gedeeld door P(payout | funded) geeft dit de payouts per uitbetalend funded account: hoe vaak een uitbetalend account uitbetaald krijgt.',
            profitFactor:
                'Totale winst gedeeld door totaal verlies over alle trades. > 1,5 is gezond, < 1,0 verliest geld.',
            rewardToRisk:
                'Reward-to-risk per trade: de dollars van een gemiddelde winsttrade gedeeld door de dollars van een gemiddelde verliestrade. Bepaalt samen met het winstpercentage de expectancy per trade in R.',
            risk5Losses:
                'Aandeel van de simulaties waarin je strategie minstens één reeks van 5 verliestrades achter elkaar had. Een hoog % betekent dat zulke reeksen gaan komen, dus zorg dat je account ze kan overleven.',
            roiOnCost:
                'Nettowinst gedeeld door de totale betaalde kosten, als percentage. = (gemiddeld netto ÷ gemiddelde totale kosten) × 100. Het rendement in dollars op je uitgaven aan kosten. Toont een streepje als de totale kosten $\u{A0}0 zijn, omdat rendement zonder uitgaven geen verhouding heeft.',
            totalCost:
                'Alle betaalde kosten per evaluatiecyclus, gemiddeld over elke simulatie, of die nu slaagde, verloren ging of door de tijd heen raakte. Met meerdere pogingen aan zitten daar de kosten in van elke nieuwe poging na een mislukte poging, verloren of time-out: opnieuw kopen bij plannen waar elke nieuwe poging een nieuwe aankoop is, en anders de goedkoopste van een reset en opnieuw kopen.',
            tradesPerPass:
                'Gemiddeld aantal evaltrades in simulaties die slagen voor de evaluatie, inclusief accounts die later in funded verloren gingen. Lager = sneller geslaagd, hoger = langzamer ploeteren.',
        },
        panel: {
            cashFlow:
                'Projecteert je realistische cashflow volgens de regels: koop een eval en doe elke mislukte poging, verloren of time-out, opnieuw tegen de goedkoopste van een reset (na je resetkorting) en opnieuw kopen (na je evalkorting), of tegen de prijs van opnieuw kopen als het plan geen reset heeft of elke nieuwe poging daar een nieuwe aankoop is, zolang de tijdlijn nog dagen over heeft; de kosten van elke nieuwe poging worden geboekt op de dag waarop de mislukte poging eindigt, de eerste evalkosten en abonnementsmaand worden geboekt bij de aankoop, elke latere maand wanneer die wordt verlengd en de activatie op de dag van het slagen; de bundelkorting geldt alleen voor de eerste kaart van elke accountplek, op de eerste evalaankoop en de activatie daarvan, anders dan bij optimize dp in de CLI, dat gekopieerde accounts samen opnieuw koopt en de bundel op elke vernieuwing toepast. Eenmaal funded doorloopt het account de payoutladder, met kwalificerende dagen, de veiligheidsbuffer en de consistency-regel allemaal toegepast, en dat herhaalt zich voor elke nieuwe kaart die wordt gekocht nadat een account sluit of verloren gaat. Er staan nooit meer funded accounts tegelijk open dan de firm bij dit plan toestaat. De gekleurde band toont de spreiding P10–P90 van het cumulatieve netto (payouts − uitgaven) over de simulaties; de dikke lijn is de mediaan.',
            'days-to-pass-hist':
                'Verdeling van het aantal handelsdagen tot het winstdoel. Een concentratie rond de mediaan = constante timing. Een lange staart naar rechts = sommige simulaties ploeteren vele dagen door voordat ze slagen.',
            drawdown:
                'Elke lijn laat zien hoe ver een simulatie bij elke stap onder haar lopende piek zat. De dikke lijn is de mediaan van de drawdown. De stippellijn met het label Drawdownlimiet geeft de grens van de firm aan waarop het account verloren is. Handig om te zien hoe dicht simulaties meestal bij verlies van het account komen.',
            drawdownDuration:
                'Analyseert de 50 getoonde equitycurves om te meten hoelang drawdowns duren en hoe snel ze herstellen. Tijd onder water is het aandeel handelsdagen onder een eerdere piek. V-vormige periodes herstellen in minder dan 40% van hun totale duur: hoe sneller dat gaat, hoe minder de strategie op je psyche en je kapitaal drukt. Prijs van herstel toont het extra rendement dat nodig is om na een typische drawdown weer break-even te staan.',
            equity: 'Elke lichte lijn is één Monte Carlo-simulatie. De dikke lijn is de mediaan per dag over alle getoonde curves. De stippellijn met het label Doel geeft het winstdoel aan en die met het label Drawdown de drawdown-drempel. Zo zie je typische curves EN uitschieters in één beeld.',
            'final-balance-hist':
                'Verdeling van de eindsaldi over alle simulaties. Een vorm met twee bulten betekent dat veel simulaties óf verloren gaan óf netjes slagen. De referentielijnen tonen het startsaldo en het doel.',
            firmComparison:
                'Draait de simulator voor alle firms met de plangrootte die het dichtst bij je huidige keuze ligt en met je huidige tradinginvoer. Gesorteerd op netto per maand. De actieve firm is gemarkeerd; ★ is de score ten opzichte van de beste. P(geen payout) = aandeel van de simulaties dat funded werd en binnen de funded horizon geen payout nam.',
            optimalRiskSweep:
                'Draait de simulator op 10 verschillende niveaus van risico per trade (0,25% tot 5%), met al je andere invoer gelijk. De rij van je huidige risico is gemarkeerd, en het optimum van de engine voor het actieve doel heeft een ster: het hoogste netto per maand, of het hoogste netto per cyclus bij het doel cash per cyclus.',
            'pass-rate':
                'Cumulatief aandeel van de simulaties dat het winstdoel op elke dag heeft gehaald. Loopt vroeg steil op als de meeste snel slagen; vlakt laat af als de eval zich voortsleept. De asymptoot = de totale slagingskans van de eval.',
            planComparison:
                'Vergelijkt elk plan van de gekozen firm met je huidige tradinginvoer. PT:DD is de verhouding tussen winstdoel en drawdown: een lagere waarde betekent dat je minder winst nodig hebt ten opzichte van je neerwaartse risico om voor de evaluatie te slagen. Elke verhouding krijgt een beoordeling: {scale}. Verw. uitgaven zijn de totale verwachte uitgaven over alle evalpogingen (inclusief resets) tot je funded bent. P(geen payout) = aandeel van de simulaties dat funded werd en binnen de funded horizon geen payout nam. Gebruik de tabel om de accountgrootte te vinden met de gunstigste challenge-opzet voor jouw edge.',
            portfolio:
                'Stel een mandje accounts samen uit elke mix van firms en plannen. Elke rij simuleert je huidige tradinginvoer tegen de regels van die firm. De totalen tonen je verwachte maandinkomen, je totale evaluitgaven en de ROI van het portfolio samen: hetzelfde beeld als bij copy-trading, maar dan over verschillende firms.',
            resilience:
                'Hoeveel verliezen achter elkaar kan je account opvangen voordat de drawdown-regel er een eind aan maakt? Verliestolerantie = ⌊drawdownbedrag / risico per trade⌋. Buffer = tolerantie − P95 van de slechtste gesimuleerde reeks. Positief betekent dat je ruimte hebt, negatief dat een realistische slechte reeks je het account kan kosten. De tabel toont de kans op elke reekslengte tijdens een verwachte evalperiode, welke schade die aanricht en of je het overleeft. De voettekst geeft het maximale risico per trade waarmee je een reeks van je P95 overleeft.',
            returnsBreakdown:
                'Splitst het verwachte rendement op per jaar, maand, week en trade, zodat je de strategie kunt vergelijken met andere manieren om kapitaal in te zetten. Het aantal trades, de som van R per geslaagde eval en de gemiddelde tradegrootte laten concreet zien hoe een typische funded maand eruitziet. Het saldobereik is het laagste en hoogste eindsaldo over alle simulaties, inclusief verloren accounts: de staart waarop je je sizing moet afstemmen.',
            riskReturn:
                'Risicogecorrigeerde maatstaven waarmee hedgefondsen strategieën los van het kale rendement beoordelen. Sharpe (op jaarbasis): gemiddeld maandrendement / standaarddeviatie van het maandrendement × √12, berekend uit de volledige verdeling van de simulaties. Calmar: rendement op jaarbasis / mediaan van de maximale drawdown; hoger is kapitaalefficiënter. Herstelfactor: nettowinst over de periode / mediaan van de maximale drawdown: hoeveel drawdowns dekt je winst? Omega: verhouding tussen kansgewogen winsten en verliezen over alle uitkomsten. Profit factor: brutowinst / brutoverlies per trade.',
            ruleStressTest:
                'Prop firms scherpen hun regels in de loop van de tijd aan. Dit draait je huidige opzet tegen 4 hypothetische aanscherpingen: daily loss limit gehalveerd, payoutladder 20% lager, de winsteisen voor de eerste payout en per cyclus 50% hoger, en de winsteis voor een kwalificerende dag 40% hoger. Elke variant gebruikt dezelfde seed en hetzelfde aantal simulaties als de basis, voor een eerlijke vergelijking. Let op: een regelwijziging in de funded fase kan veranderen hoeveel dagen een simulatie loopt voordat het account verloren gaat of de payoutladder is afgerond, waardoor latere simulaties toch een ander toevalsverloop kunnen krijgen dan de basis zodra de twee uiteenlopen. Zie de verschillen dus als een richting, niet als een zuivere A/B-test zonder ruis. Laat zien hoe goed je edge standhoudt als de firm de regels wijzigt.',
            sensitivityFundedSurvival:
                'Kans om funded te overleven (geslaagd voor de evaluatie en het funded account binnen de funded horizon nooit verloren) over hetzelfde raster van winstpercentage × reward-to-risk. Vergelijk dit met de heatmap van het slagingspercentage van de eval om te zien waar de funded regels, en niet de eval, het beperkende risico zijn.',
            sensitivityNet:
                'Verwacht netto per maand in dollars over hetzelfde raster van winstpercentage × reward-to-risk. Leg dit naast de heatmap van het slagingspercentage van de eval om de zone te vinden die zowel veilig ALS winstgevend is.',
            sensitivityPass:
                'Slagingskans van de eval over een raster van 7×7 waarden voor winstpercentage × reward-to-risk. Camel = robuust, donker = onwaarschijnlijk. Je huidige cel is omlijnd. Zo zie je hoe vergevingsgezind je edge is voor schattingsfouten.',
            strategyAnalysis:
                'Drie kwantitatieve blikken op je strategie op één plek. Edge: hoeveel je per trade verdient en hoe zeker de simulatie is dat de edge statistisch echt is. Rendement gecorrigeerd voor risico: verhoudingen van hedgefondsniveau die winst vergelijken met volatiliteit (Sharpe), drawdown (Calmar) en neerwaarts risico (Omega). Opbouw van het rendement: hetzelfde verwachte rendement per tijdsperiode, plus het aantal trades per geslaagde eval.',
            strategyDNA:
                'Edge: expectancy per trade in R en in dollars, break-even winstpercentage (het minimale winstpercentage om bij jouw RR winst te maken) en edge-marge (hoe ver je boven break-even zit). Kelly-sizing: de wiskundig optimale inzet voor groei op lange termijn en de halve Kelly-fractie die de meeste professionals gebruiken. Kelly-index < 0,25 = te kleine inzet, 0,25–0,75 = optimale zone, > 1,0 = te grote inzet (negatieve verwachte loggroei). Zekerheid van de edge: Z-score van je edge over één eval, en het minimale aantal trades om je edge met 95% statistische zekerheid te bevestigen.',
            tailRisk:
                'Value at Risk (VaR) en Conditional VaR (Expected Shortfall), berekend uit de volledige verdeling van de simulaties. VaR 95% is het verlies waar je in 19 van de 20 simulaties niet overheen gaat. CVaR 95% is het gemiddelde verlies in de slechtste 5% van de uitkomsten: het beschrijft de vorm van de staart, niet alleen waar die begint. De staartratio vergelijkt de winst op het 95e percentiel met het verlies op het 5e percentiel; boven 1 is je staart aan de winstkant groter dan die aan de verlieskant.',
        },
    };
