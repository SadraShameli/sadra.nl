import { type propOverviewExpectedNetMessages } from '~/lib/i18n/messages/en/propOverview/expectedNet';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewExpectedNetMessages: Translated<
    typeof propOverviewExpectedNetMessages
> = {
    activeSlots: 'Actieve funded plekken',
    assumptionsLabel:
        'Aannames over de overgang naar live en payouttriggers achter de cijfers',
    creditBasis:
        'Het hoofdcijfer is zonder credit (geen horizoncredit); het cijfer inclusief credit staat ernaast en bepaalt de volgorde van de plannen.',
    creditSensitive:
        '{plan}: het optimum voor de payoutgrootte is gevoelig voor credit, dus de cijfers zonder credit zouden een andere aanvraaggrootte kiezen.',
    documented: 'Gedocumenteerd beleid',
    documentedInclusive: 'Gedocumenteerd beleid, inclusief credit',
    documentedNet: 'Gedocumenteerd beleid, netto per maand (zonder credit)',
    documentedRequest: 'Gedocumenteerde aanvraag',
    documentedTimesSlots: 'Gedocumenteerd maal plekken',
    emptyTitle: 'Nog geen gemodelleerd plan om te waarderen',
    fractionalBasis:
        'Er is geen instrument of stop ingesteld, dus het risico is niet afgerond op hele contracten en niet begrensd door contractlimieten (de vermelde fractionele basis).',
    freshStarts:
        'Beide cijfers zijn simulaties vanaf een verse start: het gedocumenteerde beleid volgt de regel uit je regelboek zelf, en het optimum voor de payoutgrootte is de beste aanvraaggrootte op dezelfde seed.',
    noPlans:
        'De engine modelleert geen van je plannen, dus er is geen verwacht netto om te berekenen.',
    optimum: 'Optimum voor de payoutgrootte',
    optimumInclusive: 'Optimum voor de payoutgrootte, inclusief credit',
    optimumNet:
        'Optimum voor de payoutgrootte, netto per maand (zonder credit)',
    optimumRequest: 'Optimale aanvraag',
    optimumTimesSlots: 'Optimum maal plekken',
    rank: '{rank} van {total}',
    rankDocumented: 'Positie, gedocumenteerd',
    rankOptimum: 'Positie, optimum',
    refusedTitle: 'Runs die de engine weigerde',
    rulebookFailed:
        'Het verwachte netto kon niet worden berekend omdat het laden van je {sources} is mislukt.',
    rulebookPending: 'Het verwachte netto wacht tot je {sources} is geladen.',
    run: {
        'account-from-state': 'Accountwaarde vanaf de stand',
        'documented-run': 'Gedocumenteerd beleid',
        'payout-size-optimum': 'Optimum voor de payoutgrootte',
        'plan-values': 'Waarden van een vers plan',
        'portfolio-projection': 'Projectie vanaf een verse start',
        'retire-comparison': 'Vergelijking met stoppen',
        'value-chain': 'Waardeketen',
    },
    startBasis: 'Verse start',
};
