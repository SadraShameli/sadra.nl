import { type propOverviewFromStateMessages } from '~/lib/i18n/messages/en/propOverview/fromState';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFromStateMessages: Translated<
    typeof propOverviewFromStateMessages
> = {
    accountLost: 'Kans om het account voor de volgende payout te verliezen',
    accountLostFirst: 'Kans om het eerst te verliezen',
    assumptionsLabel: 'Hoe dit is berekend',
    balanceFirst: 'Vul eerst je saldo in',
    bothDays: '{days} ({sessions})',
    breach: 'Kans dat de payout zelf je het account kost',
    calendarDays: '{value} dagen{error, select, none {} other { ± {error}}}',
    creditBasis:
        'Telt alleen wat je ontvangt. Het andere cijfer telt ook de payout mee die aan het einde nog openstaat.',
    creditBasisSame:
        'Telt alleen wat je ontvangt. Een payout die aan het einde nog openstaat verandert deze cijfers niet.',
    disclosure: {
        snapshot:
            'Berekend vanaf het laatste saldo van elk account, met je regelboek.',
        values: 'De waarde is wat je van dit account kunt verwachten te ontvangen.',
    },
    emptyDescription: 'Berekend vanaf het laatste saldo van elk account.',
    emptyTitle: 'Vul eerst saldo’s in',
    expectedTime: 'Volgende payout verwacht over',
    gate: {
        'consistency-not-met':
            'Als alle winst op één dag komt, is de consistentieregel overtreden.',
        'min-trading-days-not-met':
            'Je hebt nog meer handelsdagen nodig om de eval te halen.',
    },
    gatesLabel: 'Nog nodig',
    milestone: {
        debited: 'Payout die je aanvraagt',
        gain: {
            eval: 'Wat het oplevert',
            funded: 'Effect van de payout op de waarde',
        },
        gainInfo: {
            eval: 'De waarde zodra je het winstdoel haalt, min de waarde nu.',
            funded: 'De waarde na de payout, met het geld dat je ontvangt, min de waarde nu. Een min betekent dat wachten gemiddeld meer waard is.',
        },
        label: {
            eval: 'Zodra je het winstdoel haalt',
            funded: 'Na de volgende payout, met het geld dat je ontvangt',
        },
        received: 'Je ontvangt',
        requestNowTransfer:
            'Nu aanvragen telt ook de kans mee dat deze payout je live zet.',
        unavailable: {
            breach: 'Nu niet mogelijk: als je {amount} opneemt, komt het saldo onder de drawdownlimiet en ben je het account kwijt.',
            eval: 'Niet berekend voor het winstdoel: {reason}',
            funded: 'Niet berekend na de volgende payout: {reason}',
        },
        value: '{creditFree}, of {inclusive} met de laatste open payout',
        valueLabel: 'Waarde dan',
    },
    noAccountState: 'Dit account heeft geen saldo.',
    noRulebook: 'Je regelboek is niet geladen, dus er is niets te berekenen.',
    notFunded: 'Nog niet funded',
    ownState: '{account}: vanaf het eigen saldo',
    payingTrials: 'Simulaties met een payout',
    resetFees: 'Resetkosten voor de volgende payout',
    sessionDays:
        '{value} handelsdagen{error, select, none {} other { ± {error}}}',
    sessionTime: 'Volgende payout, in handelsdagen',
    startBasis: 'Vanaf het saldo van {date}',
    valueCreditFree: 'Waarde nu',
    valueInclusive: 'Waarde nu, met de laatste open payout',
    valueLabel: 'Waarde nu',
    valueWithCredit: 'Met de laatste open payout',
};
