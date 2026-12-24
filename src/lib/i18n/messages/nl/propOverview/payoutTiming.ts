import { type propOverviewPayoutTimingMessages } from '~/lib/i18n/messages/en/propOverview/payoutTiming';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewPayoutTimingMessages: Translated<
    typeof propOverviewPayoutTimingMessages
> = {
    between: 'Tussen latere payouts',
    days: '{value} dagen',
    emptyDescription:
        'De timing wordt gemeten over funded accounts die zijn uitbetaald.',
    emptyTitle: 'Nog geen uitbetalend funded account om te meten',
    ended: '{count, plural, one {{count, number} funded account is} other {{count, number} funded accounts zijn}} geëindigd zonder payout en {count, plural, one {telt} other {tellen}} niet mee in het gemiddelde',
    explanation:
        'Dagen van funded tot de eerste payout, tegenover dagen tussen latere payouts, per plan. Accounts in één copy group die op dezelfde dag zijn gekocht tellen als één meting, met hun gemiddelde. Accounts die nog niet hebben uitbetaald tellen niet mee in het gemiddelde tot de eerste payout.',
    noSample: 'Nog geen uitbetaalde payout op dit plan om te meten.',
    sample: '{error, select, none {} other {SE {error}, }}n = {n}',
    tableLabel: 'Payouttiming per plan',
    toFirst: 'Van funded tot eerste payout',
    waiting:
        '{count, plural, one {{count, number} funded account heeft} other {{count, number} funded accounts hebben}} nog niet uitbetaald (oudste {days, plural, one {{days, number} dag} other {{days, number} dagen}}) en {count, plural, one {telt} other {tellen}} niet mee in het gemiddelde',
};
