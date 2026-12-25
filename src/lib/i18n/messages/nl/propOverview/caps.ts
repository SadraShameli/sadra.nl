import { type propOverviewCapsMessages } from '~/lib/i18n/messages/en/propOverview/caps';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewCapsMessages: Translated<
    typeof propOverviewCapsMessages
> = {
    cap: 'Toegestaan',
    capScope: 'Geldt voor',
    disclosure: {
        perPlan:
            'Geteld per plan. Een firm kan ook één limiet voor alle plannen samen hebben.',
        pooledPartial:
            'Niet elke firm zegt hoe ze accounts telt, dus ze kan er minder toestaan dan hier staat.',
        pooledVerified: 'Geteld zoals elke firm zegt dat ze dat doet.',
        verifiedElsewhere:
            'Geteld per plan. Limieten voor een hele firm staan in de kaart hieronder.',
    },
    emptyTitle: 'Nog geen funded accounts',
    household:
        '{firms} {count, plural, one {telt} other {tellen}} alle accounts in één huis samen. Accounts van anderen in je huis staan hier niet bij.',
    ledgerOnly:
        '{count, plural, one {{count, number} account zonder plan telt} other {{count, number} accounts zonder plan tellen}} hier niet mee. Controleer de limiet van de firm voor {count, plural, one {dat account} other {die accounts}} zelf.',
    overCap: '{count} te veel',
    planCap: 'Toegestaan per plan',
    poolCounting:
        'Funded accounts die actief of opgeschort zijn, tellen mee. Live, afgelopen en gearchiveerde accounts niet.',
    poolFreeSlots: 'Nog toegestaan',
    scope: {
        'cap-scope-unverified': 'Niet bekend',
        'per-plan': 'Elk plan',
        'shared-pool': 'Alle plannen samen',
    },
    suspended:
        '{count, plural, one {{count, number} opgeschort account telt} other {{count, number} opgeschorte accounts tellen}} ook mee',
    unverified: 'Niet bekend',
    unverifiedFirm: '{firm}: niet bekend hoe accounts worden geteld',
    unverifiedFirmsLabel: 'Firms die niet zeggen hoe ze tellen',
};
