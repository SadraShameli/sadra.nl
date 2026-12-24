import { type propEngineAdvisorDifferenceReasonMessages } from '~/lib/i18n/messages/en/propEngine/advisor/differenceReason';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorDifferenceReasonMessages: Translated<
    typeof propEngineAdvisorDifferenceReasonMessages
> = {
    cause: {
        'no-gate-run': 'er is geen gate-run vastgelegd',
        'retained-cushion-mismatch':
            'de behouden cushion kwam niet overeen met de vaste baseline',
        'solve-cap-reached':
            'de solver bereikte zijn limiet voordat hij convergeerde',
        'stale-tree': 'de gate draaide op een verouderde code-tree',
    },
    override: {
        beyondNoise:
            'je payout-aanvraag levert meer op dan de beste payoutgrootte van de engine, buiten de ruisband van de sweep, dus de beste rij van de sweep is niet de beste grootte',
        figures:
            '{overrideNet} bij een aanvraag van {overrideRequest} tegenover {optimumNet} bij {optimumRequest}, kans op verlies van het account {overrideBust} tegenover {optimumBust}, met {cushion} behouden ({basis}).',
        fromStart:
            'In de sweep van payoutgroottes over {days} funded dagen: {comparison}. Netto per maand inclusief credit {figures}',
        fromState:
            'In de sweep van payoutgroottes over {days} funded dagen: {comparison}. Verwachte cash inclusief credit over het funded venster {figures}',
        moreBust:
            'je payout-aanvraag levert meer op dan de beste payoutgrootte van de engine, maar met een hogere kans op verlies van het account',
        underperforms:
            'je payout-aanvraag presteert slechter dan de beste payoutgrootte van de engine',
    },
    refusal: {
        'flat-below-one-contract':
            'het gedocumenteerde vaste risico komt uit onder één contract bij de ingevulde stop',
        'no-candidates':
            'voor dit plan en deze stop kon geen funded kandidaat worden gemaakt',
        'payout-override-rejected':
            'de persoonlijke payout-aanvraag is geen positief bedrag in hele centen, dus die is genegeerd en de aanvraag uit het regelboek is gebruikt',
    },
    text: {
        aggressiveOptimumChurn:
            'Een geverifieerd gedragspatroon markeert dit als agressieve sizing: "{quote}"',
        assumedInputs:
            'Een of meer invoerwaarden zijn standaardwaarden, niet gemeten; zie de lijst met aannames.',
        candidatesLeftOut:
            '{count, plural, one {# kandidaat} other {# kandidaten}} weggelaten uit de sweep.',
        ceilingCap: 'Beperkt tot het winstplafond van {ceiling} voor vandaag.',
        consistencyCap:
            'Beperkt tot {maximum}, de hoogste winst van vandaag voordat de payout opschuift.',
        consistencyNotEvaluated:
            'Dit plan heeft geen consistency-regel om te beoordelen.',
        cushionCap:
            'Beperkt zodat minstens {cushion} aan behouden cushion overblijft.',
        dailyLossCap: 'Beperkt door de daily loss limit van {limit}.',
        documentedLadderNeverFunded:
            'Je gedocumenteerde ladder kreeg het account in {sims} gesimuleerde pogingen nooit funded, dus er zijn geen kosten of snelheid om met het optimum te vergelijken.',
        documentedLadderNotScored:
            'Je gedocumenteerde ladder is aangevraagd maar niet beoordeeld ({sims} simulaties gepland), dus die is niet met het optimum vergeleken.',
        dpGridMisaligned:
            'De drawdown van {drawdown} is geen heel veelvoud van de cushionstap van {step}; alleen ter informatie.',
        dpGridSaturation:
            'Het DP-raster is bij deze stand verzadigd; de oplossing kan hier minder betrouwbaar zijn.',
        dpIneligible: 'Niet geschikt voor de DP: {reason}',
        dpModelGap: 'Het DP-model heeft hier een bekende beperking: {gap}',
        dpNotValidated: 'Het DP-resultaat is niet gevalideerd ({cause}).',
        dpObjectiveMismatch:
            'Deze DP-rij is berekend voor een ander doel dan hier getoond.',
        dpPayoutPolicyMismatch:
            'Deze DP-rij gebruikte een ander payoutbeleid dan het hoofdadvies.',
        dpStateUnreached:
            'Dag {day} ligt voorbij de horizon van deze DP-oplossing; de stand is nooit bereikt.',
        engineInputsRefused: 'De engine weigerde deze invoer: {refusal}.',
        engineLadderNeverFunded:
            'De beste ladder van de engine kreeg het account in {sims} gesimuleerde pogingen nooit funded, dus kosten of snelheid tot funded zijn hier niet te vergelijken.',
        firmMinimumAboveRequest:
            'Aangevraagd {requested}, verhoogd naar het minimum van de firm van {minimum}.',
        flatRiskIgnoresState:
            'Het gedocumenteerde vaste risico van {documented} negeert je huidige stand; een vergelijking over één stap verkiest {optimum} boven de gedocumenteerde {documented}, {gap}; daarna gedocumenteerde sizing.',
        freshStartApproximation:
            'Dit optimum is berekend vanaf een verse start, niet vanaf de huidige stand van het account.',
        gapExact: 'een exact verschil zonder gemeten onzekerheid',
        gapInStandardErrors: '{count} gecombineerde SE’s uit elkaar',
        horizonCreditOneRequest:
            'Over de horizon van {days} dagen omvat het credit maar één payout-aanvraag.',
        liveFloorMinimumTrade:
            'Dit account staat op zijn live-ondergrens, waarop het nog leeft. De kleinste trade die te plaatsen is, is {isPlaced, select, yes {één contract bij je ingevulde stop} other {één cent, omdat er geen instrument en stop zijn ingevuld}}, {risk} risico. Elk verlies gaat door de live-ondergrens, en een live account is niet opnieuw te kopen. Dat deze ene trade wordt aangeboden is de afspraak van deze tool over een minimale trade, geen regel van de firm; niet handelen is het alternatief.',
        liveFloorMinimumTradeLimited:
            '{trade} De limieten ernaast (de dagelijkse verliesruimte en een eventueel persoonlijk maximaal risico per trade) laten maar {affordable} risico over.',
        liveFloorMinimumTradeRefused:
            '{trade} De limieten ernaast (de dagelijkse verliesruimte en een eventueel persoonlijk maximaal risico per trade) laten er geen ruimte voor, dus er wordt geen trade aangeboden.',
        liveModelApproximation:
            'Voor deze firm bestaat geen livemodel op accountniveau; in plaats daarvan is de regel op firmniveau gebruikt.',
        liveNotModeled:
            'Regels voor de livefase zijn voor deze firm niet gemodelleerd.',
        liveTriggersNotChecked:
            'Triggers voor de overgang naar live zijn nog niet geverifieerd; de enginecijfers hier zijn optimistisch.',
        noCushion:
            'Er is geen behouden cushion ingesteld, dus er geldt geen cushionlimiet.',
        objectiveSpeedVsMonthlyNet:
            'Dit optimum is gekozen op snelheid tot funded, niet op verwacht netto per maand.',
        payoutPolicyDiffers:
            'De gedocumenteerde payout-aanvraag van het hoofdadvies is {headline}, maar dit cijfer gebruikte het optimum voor de payoutgrootte van {engine}.',
        personalCap:
            'Beperkt door je persoonlijke maximale risico per trade van {cap}.',
        planRulesChanged:
            'De regels van dit plan zijn veranderd sinds het advies is berekend; ververs het.',
        remainingTargetCap:
            'Beperkt tot de {remaining} die nog resten tot het winstdoel.',
        retainedCushionBasis:
            'De behouden cushion is de hoogste van {rulebook} uit het regelboek en {d4} uit D4.',
        staleAdvice:
            'Dit advies is van de snapshot van {date} en is verouderd; rungbedragen worden niet getoond.',
        suspended:
            'Dit account is opgeschort, dus er is geen advies over sizing, dagplan of payout.',
        wholeContractPlacement:
            'Geplaatst als {contracts, plural, one {# heel contract} other {# hele contracten}}, naar beneden afgerond vanaf het gedocumenteerde risico.',
        withinNoise:
            'Het verschil van {gap} valt binnen {threshold} aan ruis; behandel deze als gelijk.',
        wouldTriggerLive:
            'Dit zou een overgang naar een live account activeren: {trigger}.',
    },
};
