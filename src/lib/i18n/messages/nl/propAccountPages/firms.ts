import { type firmsPageMessages } from '~/lib/i18n/messages/en/propAccountPages/firms';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchFirmsPageMessages: Translated<typeof firmsPageMessages> = {
    cells: {
        since: 'Sinds {date}',
    },
    columns: {
        active: 'Actief',
        firm: 'Firm',
        firstPurchase: 'Eerste aankoop',
        lastActivity: 'Laatste activiteit',
        lifetime: 'In totaal',
        movedLive: 'Naar live',
        status: 'Status',
        transferRate: 'Kans om live te gaan',
    },
    emptyDescription:
        'Een firm verschijnt hier zodra je er een account toevoegt.',
    emptyTitle: 'Nog geen firms',
    form: {
        changeStatus: 'Status wijzigen',
        couldNotSave: 'Opslaan is niet gelukt',
        description: 'Of je bij deze firm nog accounts koopt.',
        reason: 'Reden',
        save: 'Opslaan',
        saved: '{status} opgeslagen.',
        sentLiveOn: 'Live gezet op',
        since: 'Sinds',
        status: 'Status',
    },
    lead: 'Je firms, en of je klaar bent voor grotere accounts.',
    loadFailed: 'Je firms konden niet worden geladen',
    metaDescription: 'Je firms, en of je klaar bent voor grotere accounts.',
    metaTitle: 'Firms',
    missing: {
        firstPurchase: 'Je hebt hier nog geen account gekocht.',
        lastActivity: 'Hier is nog niets gebeurd.',
    },
    rosterTitle: 'Je firms',
    scaleGate: {
        allMet: 'Je bent klaar voor grotere accounts.',
        thresholdsNotSet:
            'Vul in je regelboek in hoeveel resultaten je wilt zien voordat je naar grotere accounts gaat.',
        title: 'Klaar voor grotere accounts?',
        unmet: {
            'cohort-multiple-not-above-one':
                'Je afgelopen accounts hebben niet meer opgeleverd dan ze kostten',
            'cohort-sample-below-threshold': 'Te weinig afgelopen accounts',
            'eval-attempts-below-threshold': 'Te weinig evalpogingen',
            'funded-accounts-below-threshold': 'Te weinig funded accounts',
            'pooled-net-not-beyond-noise': 'Je winst kan nog geluk zijn',
            'trades-below-threshold': 'Te weinig trades in je journal',
        },
    },
    statusesOutdated:
        'Je firms konden niet worden vernieuwd, dus je kunt nu niet opslaan.',
    title: 'Firms',
    transferRate: {
        estimate: '{rate}, uit {sampleSize}',
        estimateWithInterval:
            '{rate} (tussen {lower} en {upper}), uit {sampleSize}',
        perFundedAccountMonth: 'Per funded maand: {estimate}',
        perPaidPayout: 'Per payout: {estimate}',
    },
};
