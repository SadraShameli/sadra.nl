import { type propOverviewTiltMessages } from '~/lib/i18n/messages/en/propOverview/tilt';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewTiltMessages: Translated<
    typeof propOverviewTiltMessages
> = {
    costWithUnpriced: '{cost}, {unpriced} zonder bedrag',
    dropped:
        '{count, plural, one {{count, number} overtreding heeft} other {{count, number} overtredingen hebben}} geen account en {count, plural, one {telt} other {tellen}} niet mee.',
    emptyTitle: 'Nog geen maanden',
    failed: 'Niet berekend: je {sources} zijn niet geladen.',
    netCash: 'Netto',
    netWithout: 'Netto zonder overtredingen',
    pending: 'Verschijnt zodra je overtredingen geladen zijn.',
    unpriced:
        '{count, plural, one {{count, number} overtreding heeft} other {{count, number} overtredingen hebben}} geen bedrag en {count, plural, one {telt} other {tellen}} niet mee.',
    violationCost: 'Kosten van overtredingen',
};
