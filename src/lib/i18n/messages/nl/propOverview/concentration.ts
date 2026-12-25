import { type propOverviewConcentrationMessages } from '~/lib/i18n/messages/en/propOverview/concentration';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewConcentrationMessages: Translated<
    typeof propOverviewConcentrationMessages
> = {
    basis: 'Wat je kunt opnemen boven de buffer die je houdt{cushion, select, none {} other { ({cushion})}}, met je laatste saldo’s.',
    caveat: {
        both: '{firm}: {stale, plural, one {{stale, number} account heeft} other {{stale, number} accounts hebben}} een oud saldo en {unreadable, plural, one {{unreadable, number} account kon} other {{unreadable, number} accounts konden}} niet worden gelezen, dus het bedrag kan verouderd zijn.',
        newBalance:
            '{firm}: {count, plural, one {{count, number} account heeft een nieuw saldo nodig en telt} other {{count, number} accounts hebben een nieuw saldo nodig en tellen}} niet mee.',
        noBalance:
            '{firm}: {count, plural, one {{count, number} account heeft nog geen saldo en telt} other {{count, number} accounts hebben nog geen saldo en tellen}} niet mee.',
        stale: '{firm}: {stale, plural, one {{stale, number} account heeft} other {{stale, number} accounts hebben}} een oud saldo, dus het bedrag kan verouderd zijn.',
        unknownCushion: '{firm}: {note}.',
        unreadable:
            '{firm}: {unreadable, plural, one {{unreadable, number} account kon} other {{unreadable, number} accounts konden}} niet worden gelezen, dus het bedrag kan verouderd zijn.',
    },
    emptyTitle: 'Nog geen funded account met winst',
    inProfit: '{count} van {total}',
    inProfitHeader: 'Accounts met winst',
    limits: {
        both: 'Je krijgt een melding bij {count} accounts met winst bij één firm, of bij {share} van je geld bij één firm.',
        count: 'Je krijgt een melding bij {count} accounts met winst bij één firm.',
        off: 'Stel in je regelboek een grens in om een melding te krijgen.',
        share: 'Je krijgt een melding bij {share} van je geld bij één firm.',
    },
    modeledFirmsOnly: 'Accounts zonder plan tellen niet mee.',
    recentPayouts:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}}, {amount} in {days} dagen',
    recentPayoutsHeader: 'Recente payouts',
    sinceLive:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}}, {amount} {date, select, never {in totaal} other {sinds {date}}}',
    sinceLiveHeader: 'Sinds je laatst live ging',
    whereProfitSits:
        'Een firm kan je live zetten als je daar veel winst hebt. Dit toont waar je geld staat.',
    withdrawable: 'Je kunt opnemen',
    withdrawableShare: 'Deel van je totaal',
};
