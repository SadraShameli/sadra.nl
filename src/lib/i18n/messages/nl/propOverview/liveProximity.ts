import { type propOverviewLiveProximityMessages } from '~/lib/i18n/messages/en/propOverview/liveProximity';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewLiveProximityMessages: Translated<
    typeof propOverviewLiveProximityMessages
> = {
    accountsLabel: 'Per account',
    allTime: 'Altijd',
    disclosure:
        'Staat er alleen als de firm zegt na hoeveel payouts je live gaat. Aangevraagde payouts tellen ook mee.',
    firmsLabel: 'Per firm',
    firmTrigger: 'Payouts tot live',
    noAccount: 'Geen funded accounts',
    noSource: 'Niet bekend',
    notChecked: 'Niet gecontroleerd',
    noTrigger: 'Je firms hebben geen vast aantal payouts',
    paidPayouts: 'Payouts',
    paidSince: 'Payouts sindsdien',
    perAccountTrigger: 'Payouts tot live',
    quoteSource: '“{quote}” {url}, {date}',
    since: 'Sinds',
    singleDay:
        '{amount} winst op één dag {effect, select, automatic {zet het account live} other {kan het account live zetten}}{excess, select, forfeited {; wat erboven zit, verlies je} other {}}',
    singleDayLabel: 'Live na één goede dag',
    sourceChecked: '{url}, {date}',
    unmeasured:
        '{plan} gaat ook live na {amount} aan payouts. Dat telt hier niet mee.',
    unmodeled: {
        ledgerOnly:
            '{count, plural, one {{count, number} account zonder plan telt} other {{count, number} accounts zonder plan tellen}} niet mee.',
        unresolved:
            '{count, plural, one {{count, number} account met een oud plan telt} other {{count, number} accounts met een oud plan tellen}} niet mee.',
    },
    unverifiedTriggers:
        '{count, plural, one {{count, number} account zit bij een firm die} other {{count, number} accounts zitten bij firms die}} niet {count, plural, one {zegt} other {zeggen}} wanneer je live gaat.',
};
