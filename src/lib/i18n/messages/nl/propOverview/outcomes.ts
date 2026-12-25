import { type propOverviewOutcomesMessages } from '~/lib/i18n/messages/en/propOverview/outcomes';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewOutcomesMessages: Translated<
    typeof propOverviewOutcomesMessages
> = {
    expected: 'Verwacht',
    fundedSurvival: 'Blijft funded',
    info: 'Hoe vaak je een eval haalt en het funded account houdt, naast wat de simulatie verwacht. Hoger is beter.',
    instantFunded: 'Geen eval',
    ledgerOnly:
        '{count, plural, one {{count, number} account zonder plan telt} other {{count, number} accounts zonder plan tellen}} niet mee.',
    modeled: {
        failed: 'De verwachte cijfers zijn niet beschikbaar: {error}',
        pending: 'De verwachte cijfers worden berekend.',
        ready: 'De verwachte cijfers komen uit {trials} van {days} funded dagen, met je regelboek.',
    },
    open: 'Nog open',
    openSurvivors:
        '{count, plural, one {{count, number} funded account is} other {{count, number} funded accounts zijn}} nog open en {count, plural, one {telt} other {tellen}} als behouden, dus het echte cijfer kan lager worden.',
    sessions: 'Handelsdagen tot funded',
    survivalBasis:
        'Het verwachte cijfer kijkt {days} handelsdagen vooruit, je eigen cijfer telt elk funded account, ook nieuwe.',
    survivalOver: '{rate} over {days} handelsdagen',
};
