import { type propOverviewExpectedNetMessages } from '~/lib/i18n/messages/en/propOverview/expectedNet';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewExpectedNetMessages: Translated<
    typeof propOverviewExpectedNetMessages
> = {
    activeSlots: 'Funded accounts',
    assumptionsLabel: 'Hoe dit is berekend',
    creditBasis:
        'Het grote cijfer telt alleen payouts die je ontvangt. Het andere telt ook de payout mee die aan het einde nog openstaat.',
    creditSensitive:
        '{plan}: als je alleen telt wat je ontvangt, is een ander payoutbedrag het beste.',
    documented: 'Jouw regels',
    documentedInclusive: 'Jouw regels, met de laatste open payout',
    documentedNet: 'Per account, je regels',
    documentedRequest: 'Jouw payoutbedrag',
    documentedTimesSlots: 'Netto per maand, je regels',
    emptyTitle: 'Nog geen accounts met een plan',
    fractionalBasis:
        'Zonder instrument en stop worden risico’s niet op hele contracten afgerond.',
    freshStarts:
        'Beide cijfers beginnen met een nieuw account. “Jouw regels” gebruikt je regelboek, het andere het beste payoutbedrag.',
    noPlans: 'Geen van je plannen is te berekenen.',
    optimum: 'Beste payoutbedrag',
    optimumInclusive: 'Beste payoutbedrag, met de laatste open payout',
    optimumNet: 'Per account, beste payoutbedrag',
    optimumRequest: 'Beste payoutbedrag',
    optimumTimesSlots: 'Netto per maand, beste payoutbedrag',
    orderSensitive:
        'Welk plan het meest oplevert, hangt af van het payoutbedrag dat je kiest.',
    rank: '{rank} van {total}',
    rankDocumented: 'Plaats, jouw regels',
    rankOptimum: 'Plaats, beste payoutbedrag',
    refusedTitle: 'Niet berekend',
    rulebookFailed: 'Niet berekend: je {sources} is niet geladen.',
    rulebookPending: 'Wordt berekend zodra je {sources} is geladen.',
    run: {
        'account-from-state': 'Waarde van het account nu',
        'documented-run': 'Jouw regels',
        'payout-size-optimum': 'Beste payoutbedrag',
        'plan-values': 'Waarde van een nieuw account',
        'portfolio-projection': 'Vooruitkijken',
        'retire-comparison': 'Stoppen of doorhandelen',
        'value-chain': 'Waarde per stap',
    },
    startBasis: 'Nieuw account',
};
