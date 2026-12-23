import { type propOverviewTiltMessages } from '~/lib/i18n/messages/en/propOverview/tilt';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewTiltMessages: Translated<
    typeof propOverviewTiltMessages
> = {
    dropped:
        '{count, plural, one {{count, number} vastgelegde overtreding hoort bij geen account in de lijst en zit} other {{count, number} vastgelegde overtredingen horen bij geen account in de lijst en zitten}} niet in deze verdeling.',
    emptyTitle: 'Nog geen maanden met netto cash',
    failed: 'Tilt en variantie konden niet worden gescheiden omdat het laden van je {sources} is mislukt.',
    netCash: 'Netto cash',
    netWithout: 'Netto zonder overtredingen',
    pending:
        'Tilt tegenover variantie wordt nog niet getoond omdat je regelovertredingen nog laden.',
    violationCost: 'Kosten van overtredingen',
};
