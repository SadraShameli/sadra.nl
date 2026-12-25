import { type firmsPageMessages } from '~/lib/i18n/messages/en/propAccountPages/firms';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchFirmsPageMessages: Translated<typeof firmsPageMessages> = {
    addAccount: 'Account toevoegen',
    cells: {
        firstPurchase: 'Eerst gekocht {date}',
        since: 'Sinds {date}',
    },
    columns: {
        active: 'Open accounts',
        firm: 'Firm',
        lastActivity: 'Laatste activiteit',
        lifetime: 'Accounts',
        movedLive: 'Live gegaan',
        status: 'Status',
        transferRate: 'Kans om live te gaan',
    },
    emptyDescription:
        'Firms verschijnen hier nadat je je eerste account hebt toegevoegd.',
    emptyTitle: 'Nog geen firms',
    form: {
        changeStatus: 'Status wijzigen',
        chooseReason: 'Kies een reden',
        couldNotSave: 'Opslaan is niet gelukt',
        description: 'Of je bij deze firm nog accounts koopt.',
        reason: 'Reden',
        save: 'Opslaan',
        saved: '{status} opgeslagen.',
        sentLiveOn: 'Live gegaan op',
        since: 'Sinds',
        status: 'Status',
        title: 'Status van {firm}',
    },
    lead: 'Je firms, en of je klaar bent voor grotere accounts.',
    loadFailed: 'Je firms konden niet worden geladen',
    missing: {
        lastActivity: 'Hier is nog niets gebeurd.',
    },
    rosterTitle: 'Je firms',
    scaleGate: {
        condition: {
            'cohort-multiple-not-above-one':
                'Rendement van je beëindigde accounts',
            'cohort-sample-below-threshold': 'Beëindigde accounts',
            'eval-attempts-below-threshold': 'Evalpogingen',
            'funded-accounts-below-threshold': 'Funded accounts',
            'pooled-net-not-beyond-noise': 'Winst die meer is dan geluk',
            'trades-below-threshold': 'Trades in je journal',
        },
        description:
            'Haal ze alle zes voordat je grotere accounts koopt. De aantallen stel je in je regelboek in.',
        met: 'Gehaald',
        noProfitYet: 'Nog geen funded maanden',
        noReturnYet: 'Nog geen beëindigde accounts',
        notMet: 'Nog niet gehaald',
        notReady: 'Nog niet',
        profit: '{profit} per maand per funded account, meer dan {needed} nodig',
        profitWithoutMargin:
            '{profit} per maand per funded account, een tweede maand nodig',
        progress: '{count}, minstens {needed} nodig',
        ready: 'Klaar',
        return: '{multiple}, meer dan {needed} nodig',
        thresholdsNotSet:
            'Vul in <link>je regelboek</link> in hoeveel resultaten je wilt zien voordat je grotere accounts koopt.',
        title: 'Klaar voor grotere accounts?',
    },
    statusesOutdated:
        'Je firms konden niet worden vernieuwd, dus je kunt nu niet opslaan.',
    transferRate: {
        estimate: '{rate}, uit {sampleSize}',
        estimateWithInterval:
            '{rate} (tussen {lower} en {upper}), uit {sampleSize}',
        minimum:
            'De kans om live te gaan zie je vanaf {minimum} betaalde payouts of funded maanden bij een firm.',
        perFundedAccountMonth: 'Per funded maand',
        perPaidPayout: 'Per payout',
    },
};
