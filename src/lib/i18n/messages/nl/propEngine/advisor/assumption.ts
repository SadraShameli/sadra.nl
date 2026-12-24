import { type propEngineAdvisorAssumptionMessages } from '~/lib/i18n/messages/en/propEngine/advisor/assumption';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorAssumptionMessages: Translated<
    typeof propEngineAdvisorAssumptionMessages
> = {
    cumulativePayoutTrigger:
        'De simulatie stuurt een account live zodra de ontvangen payouts, geteld na de winstverdeling, samen {amount} zijn, de bevestigde trigger van de firm (bron: {url}, opgehaald {fetchedOn}, citaat: "{quote}"). De payout die het bedrag bereikt wordt nog betaald. {continuation} De gedocumenteerde payout-aanvraag is niet tegen deze trigger gecontroleerd.',
    kind: {
        'calendar-anchor-missing':
            'Er is geen datum van een trade of payout bij de firm vastgelegd, dus de dageneis voor de payout begint bij nul.',
        'calendar-week-progress-defaulted':
            'Niet vastgelegd is hoeveel sessies van de huidige kalenderweek voorbij zijn en of er in een daarvan is gehandeld, dus de wekelijkse handelseis begint met een verse week.',
        'contract-cap-instrument-assumed':
            'De contractlimiet is geschat op het standaardinstrument van het plan.',
        'cumulative-payout-defaulted':
            'Er zijn payouts opgenomen maar er is geen totaalbedrag aan payouts ingevuld, dus het ontvangen totaal telt als nul, wat kan onderschatten hoe dicht het account bij een limiet of trigger op het totaal zit.',
        'cumulative-qualifying-days-assumed':
            'Kwalificerende dagen sinds de laatste payout zijn direct ingevuld, niet afgeleid uit tradedatums.',
        'cycle-best-day-profit-assumed-worst-case':
            'Er is geen beste dag van de cyclus ingevuld, dus het slechtste geval (de winst van vandaag sinds de laatste payout) is aangenomen.',
        'dashboard-floor-mismatch':
            'De ingevulde ondergrens van het dashboard was hoger dan de gereconstrueerde ondergrens, dus de hogere, veiligere ondergrens is gebruikt.',
        'elapsed-days-approximated-from-trading-days':
            'Verstreken dagen zijn benaderd uit handelsdagen, niet uit de echte startdatum van de poging.',
        'eval-best-day-profit-defaulted':
            'Voor deze evaluatie is geen winst van de beste dag ingevuld, dus die telt als nul en de consistency-regel lijkt gehaald.',
        'firm-payout-count-not-checked':
            'Het payoutoverzicht van de firm kon niet worden gelezen, dus aangevraagde payouts op je andere accounts bij deze firm tellen als geen, wat kan overschatten hoe ver de firm van een live-trigger af is.',
        'funded-resets-from-events':
            'Het aantal funded resets is zoals vastgelegd of ingevuld, niet afgeleid uit een volledige geschiedenis.',
        'gross-only-payouts':
            'Minstens één betaalde payout heeft geen nettobedrag, dus het brutobedrag telt als ontvangen.',
        'ladder-step-widened':
            'Het ladderraster gebruikt een grovere risicostap dan de standaard zodat het binnen de maximale grootte blijft.',
        'last-payout-balance-assumed-current':
            'Er is geen saldo bij de laatste payout ingevuld, dus het huidige saldo is aangenomen.',
        'live-model-approximation':
            'Voor dit plan bestaat alleen een livemodel op firmniveau, dus de liveregels zijn een benadering.',
        'live-not-modeled': 'Voor dit plan is geen livefase gemodelleerd.',
        'live-start-balance-defaulted':
            'Er is geen bruikbaar live-startsaldo ingevuld, dus de standaardstart van het liveplan is gebruikt en de winst per niveau kan onjuist zijn.',
        'live-transfer-hazard-not-priced':
            'Je hebt een overgangskans naar live ingevuld voor een firm in deze simulatie, maar die draait alsof er nooit een account live gaat, dus de cijfers bewegen niet mee met die kans.',
        'live-triggers-not-checked':
            'Live-triggers op de limiet van payouts in totaal zijn nog niet gecontroleerd, dus de enginecijfers hier zijn optimistisch.',
        'no-holiday-calendar':
            'Dageneisen in kalenderdagen gebruiken alleen weekdagen; feestdagen zijn niet uitgesloten.',
        'payouts-taken-defaulted':
            'Er is geen aantal payouts ingevuld, dus er is aangenomen dat er geen payout is opgenomen.',
        'peak-order-assumed':
            'Zonder ondergrens bij de laatste payout is de voorzichtige volgorde met de hogere ondergrens aangenomen.',
        'peak-profit-approximated':
            'De hoogst bereikte winst is niet volledig ingevuld, dus het winstniveau voor limieten die daarop schalen is benaderd uit de ingevulde saldo’s en kan lager zijn dan het echte.',
        'peak-replaced-by-dashboard-floor':
            'Er is geen hoogste saldo ingevuld, dus de ingevulde ondergrens van het dashboard vervangt de gereconstrueerde ondergrens en er is aangenomen dat de drawdown nog niet vastzit.',
        'pending-payout-assumed-in-balance':
            'Een payout-aanvraag met een datum op of voor de snapshot is verondersteld in het saldo te zitten, dus die wordt niet nog eens afgetrokken, en een aanvraag die de firm nog niet heeft afgeschreven zou overschatten hoe klaar het account is. Hetzelfde geldt voor een payout die op de datum van de snapshot zelf is afgeschreven.',
        'pending-payout-deducted':
            'Een payout die het account na de snapshot heeft verlaten, is van het saldo afgetrokken.',
        'percent-candidates-left-out':
            'Kandidaten met een percentage van de cushion zijn weggelaten zonder stopafstand.',
        'position-sizing-unspecified':
            'Position sizing (instrument en stop) is niet opgegeven, dus de sizing is fractioneel en niet afgerond op hele contracten of beperkt door de contractlimiet.',
        'qualifying-days-defaulted':
            'Er zijn geen kwalificerende dagen sinds de laatste payout ingevuld, dus er tellen er geen mee voor de dageneis voor de payout.',
        'rebuy-lag-assumed':
            'De wachttijd bij opnieuw kopen is aangenomen op nul dagen, niet gemeten.',
        'topstep-lfa-progress-defaulted':
            'De LFA-voortgang van TopStep is een standaardwaarde, niet opgeslagen.',
        'topstep-live-reserve-defaulted':
            'De voortgang van de livereserve van TopStep is een standaardwaarde, niet opgeslagen.',
        'trading-days-defaulted':
            'Voor deze evaluatie is geen aantal handelsdagen ingevuld, dus er tellen er geen mee voor het minimale aantal handelsdagen.',
    },
    labelled: '{label}. {assumption}',
    ladderGridStep: '{widened} De rasterstap is {step}.',
    sizing: {
        'live-day-policy-undocumented':
            'Het dagbeleid in de livefase is niet gedocumenteerd door de skill; het is benaderd.',
        'no-commission': 'Commissie is aangenomen op nul.',
        'no-profit-ceiling': 'Voor deze rung geldt geen winstplafond.',
        'rungs-assume-earlier-losses':
            'Latere rungs gaan ervan uit dat elke eerdere rung verloor.',
        'wins-add-no-loss-room':
            'Aangenomen is dat winst geen extra verliesruimte toevoegt.',
    },
};
