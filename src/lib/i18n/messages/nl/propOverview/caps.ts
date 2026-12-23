import { type propOverviewCapsMessages } from '~/lib/i18n/messages/en/propOverview/caps';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewCapsMessages: Translated<
    typeof propOverviewCapsMessages
> = {
    cap: 'Limiet',
    capScope: 'Bereik van de limiet',
    disclosure: {
        perPlan:
            'Limieten worden per plan geteld. Gezamenlijke limieten over de hele firm zijn nog niet gemodelleerd, dus een firm kan je eerder tegenhouden dan deze vrije plekken doen vermoeden.',
        pooledPartial:
            'Gezamenlijke limieten zijn alleen gemodelleerd voor firms waarvan een bron het beleid bevestigt. Voor een firm waarvan het bereik van de limiet niet is geverifieerd geldt de limiet per plan, dus die kan je eerder tegenhouden dan deze vrije plekken doen vermoeden.',
        pooledVerified:
            'Gezamenlijke limieten komen uit het geverifieerde beleid van elke firm zelf; een plan zonder gezamenlijke limiet wordt per plan geteld.',
        verifiedElsewhere:
            'Limieten worden per plan geteld. Gezamenlijke limieten van firms met een geverifieerde bron staan in de kaart Gezamenlijke limieten, die minder vrije plekken kan tonen dan hier.',
    },
    emptyTitle: 'Nog geen plan in gebruik',
    household:
        '{firms} {count, plural, one {telt} other {tellen}} de accounts van een huishouden samen; accounts van anderen in je huishouden zitten niet in deze cijfers.',
    ledgerOnly:
        '{count, plural, one {{count, number} kasboekaccount telt} other {{count, number} kasboekaccounts tellen}} hier niet mee; vergelijk {count, plural, one {het} other {ze}} zelf met de accountlimiet van de firm.',
    overCap: '{count} boven de limiet',
    planCap: 'Limiet van het plan',
    poolCounting:
        'Actieve en opgeschorte funded accounts tellen mee voor een limiet; accounts die live zijn gezet, geëindigde of gearchiveerde accounts en accounts van anderen in een huishouden niet.',
    poolFreeSlots: 'Vrije plekken in de gezamenlijke limiet',
    scope: {
        'cap-scope-unverified': 'Bereik van de limiet niet geverifieerd',
        'per-plan': 'Per plan',
        'shared-pool': 'Gezamenlijke limiet',
    },
    suspended:
        '{count, plural, one {{count, number} opgeschort account telt} other {{count, number} opgeschorte accounts tellen}} mee voor de limiet',
    unverified: 'Niet geverifieerd',
    unverifiedFirm: '{firm}: bereik van de limiet niet geverifieerd',
    unverifiedFirmsLabel:
        'Firms waarvan het bereik van de limiet niet is geverifieerd',
};
