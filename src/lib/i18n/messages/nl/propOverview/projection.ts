import { type propOverviewProjectionMessages } from '~/lib/i18n/messages/en/propOverview/projection';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewProjectionMessages: Translated<
    typeof propOverviewProjectionMessages
> = {
    accounts:
        '{count, plural, one {{count, number} account} other {{count, number} accounts}} gesimuleerd',
    accountsCapped:
        '{simulated} van {requested} actieve accounts gesimuleerd (het plan staat hoogstens {simulated} funded accounts toe)',
    breakEven: '{months} maanden (mediaan van de simulaties die zover komen)',
    breakEvenHeader: 'Break-evenmaand',
    chartTitle: '{plan}: netto cash per maand, band van P10 tot P90 en mediaan',
    creditBasis:
        'Alleen cash: er wordt geen credit aan het einde van de horizon geboekt, anders dan bij het verwachte netto per maand.',
    disclosure: {
        freshStart:
            'Elk plan wordt gesimuleerd als een verse start met een nieuwe aankoop van elk actief account op dat plan, volgens je gedocumenteerde beleid, niet vanaf je huidige saldo’s.',
        fromState:
            'De cijfers vanaf de stand van je eigen accounts staan op de kaart Volgende payout en worden nooit samengevoegd met deze band vanaf een verse start.',
        independent:
            'Accounts op een plan worden onafhankelijk van elkaar gesimuleerd, tot het aantal funded accounts dat het plan toestaat.',
        noCredit:
            'De tijdlijn boekt geen credit aan het einde van de horizon, terwijl het verwachte netto per maand op de kaart Verwacht netto één begrensde payout-aanvraag voor elk overlevend account meetelt, dus het zijn verschillende cijfers die niet te vergelijken zijn.',
        noInstrument:
            'Er is geen instrument of stop ingesteld, dus het risico loopt in dollars en niet in hele contracten; met een stop zou het gedocumenteerde funded risico in hele contracten worden geplaatst, mogelijk onder het gedocumenteerde risico of geweigerd.',
    },
    emptyTitle: 'Nog geen gemodelleerd plan voor een projectie',
    everPositive: 'Kans om ooit cashpositief te zijn',
    failed: 'De projectie kon niet worden berekend: {error}',
    finalNegative: 'Kans dat het eindnetto negatief is',
    finalNetMedian: 'Eindnetto, mediaan',
    finalNetP10: 'Eindnetto, P10',
    finalNetP90: 'Eindnetto, P90',
    horizon: '{days} handelsdagen',
    medianPayouts: 'Mediaan van de payouts',
    medianSpend: 'Mediaan van de uitgaven',
    noPlans:
        'Geen van je plannen heeft een actief account dat de engine modelleert, dus er is geen projectie om te berekenen.',
    notHonoured: 'Beleidsvelden die de tijdlijn niet volgt voor {plan}',
    notReached: 'Niet bereikt binnen de horizon',
    rulebookFailed:
        'De projectie kon niet worden berekend omdat het laden van je {sources} is mislukt.',
    rulebookPending: 'De projectie wacht tot je {sources} is geladen.',
    startBasis:
        'Verse start met een nieuwe aankoop van elk account, niet je huidige saldo’s',
    tradesPerDay:
        'Trades per dag: {evalTrades} in de evalfase, {fundedTrades} in de funded fase',
};
