import { type propOverviewRunMessages } from '~/lib/i18n/messages/en/propOverview/run';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewRunMessages: Translated<
    typeof propOverviewRunMessages
> = {
    computing: 'Wordt berekend.',
    lifetimeCap: {
        'live-triggers-not-checked': 'Regels voor live gaan niet gecontroleerd',
        'verified-count-trigger':
            'Hoogstens {payouts, select, 1 {1 payout} other {{payouts} payouts}}',
        'verified-no-count-trigger': 'Geen limiet op het aantal payouts',
    },
    noInstrument:
        'Zonder instrument en stop worden risico’s niet op hele contracten afgerond.',
    noOptIns: 'geen extra opties',
    payoutPolicy: {
        request: 'Payouts van {amount}',
        unresolved: 'Payoutbedrag niet bekend',
    },
    retainedCushion: {
        requested: 'Houdt {amount} in het account',
        resolved: 'Houdt {amount} in het account',
    },
};
