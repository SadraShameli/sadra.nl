import { type firmsPageMessages } from '~/lib/i18n/messages/en/propAccountPages/firms';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchFirmsPageMessages: Translated<typeof firmsPageMessages> = {
    cells: {
        since: 'sinds {date}',
    },
    columns: {
        active: 'Actief',
        firm: 'Firm',
        firstPurchase: 'Eerste aankoop',
        lastActivity: 'Laatste activiteit',
        lifetime: 'In totaal',
        movedLive: 'Naar live',
        status: 'Status',
        transferRate: 'Overgangen naar live',
    },
    emptyDescription:
        'Een firm verschijnt hier zodra je er een account toevoegt.',
    emptyTitle: 'Nog geen firms',
    form: {
        changeStatus: 'Status wijzigen',
        couldNotSave: 'Opslaan is niet gelukt',
        description:
            'Of je bij deze firm nog accounts koopt, en sinds wanneer.',
        reason: 'Reden',
        save: 'Opslaan',
        saved: '{status} opgeslagen',
        sentLiveOn: 'Live gezet op',
        since: 'Sinds',
        status: 'Status',
    },
    lead: 'Al je firms met hun status, hoe vaak ze je gemeten live zetten en of je klaar bent om op te schalen.',
    loadFailed: 'De pagina met firms kon niet worden geladen',
    metaDescription:
        'Al je firms met hun status, hoe vaak ze je gemeten live zetten en of je klaar bent om op te schalen.',
    metaTitle: 'Firms',
    missing: {
        firstPurchase: 'Bij deze firm is nog geen account gekocht.',
        lastActivity:
            'Bij deze firm is nog geen activiteit met een datum vastgelegd.',
    },
    rosterTitle: 'Je firms',
    scaleGate: {
        allMet: 'Aan alle voorwaarden om op te schalen is voldaan.',
        thresholdsNotSet:
            'Stel in het regelboek je drempels voor de data in om te zien of je klaar bent om op te schalen.',
        title: 'Opschalen',
        unmet: {
            'cohort-multiple-not-above-one':
                'De multiple van je aankoopcohorten ligt niet boven 1',
            'cohort-sample-below-threshold':
                'Het aantal beëindigde accounts ligt onder je drempel',
            'eval-attempts-below-threshold':
                'Het aantal evalpogingen ligt onder je drempel',
            'funded-accounts-below-threshold':
                'Het aantal funded accounts ligt onder je drempel',
            'pooled-net-not-beyond-noise':
                'Het gezamenlijke netto per plek komt niet boven de ruis uit',
            'trades-below-threshold':
                'Het aantal trades in je journal ligt onder je drempel',
        },
    },
    statusesLoading:
        'Je firmstatussen worden nog geladen; opslaan kan pas als ze er zijn.',
    statusesOutdated:
        'Je firmstatussen kunnen verouderd zijn, dus opslaan is uitgeschakeld tot ze weer geladen zijn.',
    title: 'Firms',
    transferRate: {
        estimate: '{rate}, n = {sampleSize}',
        estimateWithInterval:
            '{rate} (95%-BI {lower} tot {upper}), n = {sampleSize}',
        perFundedAccountMonth: '{estimate} per funded accountmaand',
        perPaidPayout: '{estimate} per uitbetaalde payout',
    },
};
