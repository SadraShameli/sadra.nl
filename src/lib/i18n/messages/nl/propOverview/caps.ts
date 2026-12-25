import { type propOverviewCapsMessages } from '~/lib/i18n/messages/en/propOverview/caps';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewCapsMessages: Translated<
    typeof propOverviewCapsMessages
> = {
    cap: 'Toegestaan',
    capScope: 'Geldt voor',
    emptyTitle: 'Nog geen funded accounts',
    household:
        '{firms} {count, plural, one {telt} other {tellen}} alle accounts in één huis samen. Accounts van anderen in je huis staan hier niet bij.',
    ledgerOnly:
        '{count, plural, one {{count, number} account zonder plan telt} other {{count, number} accounts zonder plan tellen}} hier niet mee. Controleer de limiet van de firm voor {count, plural, one {dat account} other {die accounts}} zelf.',
    overCap: '{count} te veel',
    poolCounting:
        'Funded accounts die actief of opgeschort zijn, tellen mee. Live, beëindigde en gearchiveerde accounts niet.',
    poolFreeSlots: 'Nog toegestaan bij de firm',
    scope: {
        'cap-scope-unverified': 'Niet bekend',
        'per-plan': 'Elk plan',
        'shared-pool': 'Alle plannen samen',
    },
    scopeUnknown:
        'Het is niet bekend of deze firms per plan tellen of voor alle plannen samen: {firms}. Ze kunnen minder accounts toestaan dan hier staat.',
    scopeUnknownForAll:
        'Van geen van deze firms is bevestigd of de limiet per plan geldt of voor alle plannen samen, dus ze kunnen minder accounts toestaan dan hier staat.',
    suspended:
        '{count, plural, one {{count, number} opgeschort account telt} other {{count, number} opgeschorte accounts tellen}} ook mee',
};
