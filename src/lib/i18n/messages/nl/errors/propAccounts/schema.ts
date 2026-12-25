import type {
    accountSchemaErrorMessages,
    entryErrorMessages,
    recordSchemaErrorMessages,
} from '~/lib/i18n/messages/en/errors/propAccounts/schema';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountSchemaErrorMessages: Translated<
    typeof accountSchemaErrorMessages
> = {
    control: 'mag geen besturingstekens bevatten',
    dateFormat: 'Vul een datum in, bijvoorbeeld 24 dec 2026',
    dateYear: 'moet een datum zijn van {firstYear} tot en met {lastYear}',
    empty: 'mag niet leeg zijn',
    firmName: 'De naam van de firm {problem}.',
    firstFundedTradeBeforeFunded:
        'de eerste funded trade kan niet voor de funded datum liggen',
    firstFundedTradeBeforePurchase:
        'de eerste funded trade kan niet voor de aankoopdatum liggen',
    fundedBeforePurchase:
        'een account kan niet funded zijn voordat het is gekocht',
    groupName: 'De naam van de groep {problem}.',
    noteCharacters:
        'mag geen besturingstekens, tekens voor schrijfrichting of tekens zonder breedte bevatten, behalve word joiners',
    replacesItself: 'een account kan zichzelf niet vervangen',
    singleLine:
        'moet één regel zijn zonder besturingstekens, tekens voor schrijfrichting of onzichtbare tekens',
    tagProblem: 'Tag "{tag}": {problem}',
    tagsInvalid: 'Deze tags kunnen niet worden opgeslagen',
    tooLong: 'mag maximaal {max} tekens lang zijn',
    tooManyTags: 'mag maximaal {max} tags hebben',
};

export const dutchEntryErrorMessages: Translated<typeof entryErrorMessages> = {
    count: 'Vul een heel getal van 0 of meer in',
    money: 'Gebruik een komma voor centen en maximaal 2 decimalen, zoals 51200,50',
    moneyOutOfRange: 'Dollarbedrag buiten het bereik: "{amount}"',
};

export const dutchRecordSchemaErrorMessages: Translated<
    typeof recordSchemaErrorMessages
> = {
    affectedAccountTwice:
        'elk betrokken account kan maar één keer worden bevestigd',
    affectsItself:
        'het account dat live gaat kan niet een van de betrokken accounts zijn',
    approvedBeforeRequested:
        'een payout kan niet zijn goedgekeurd voordat die is aangevraagd',
    bothFirms:
        'kies een firm uit de lijst of een van je eigen firms, niet allebei',
    bustCauseWithoutBust:
        'alleen een verloren account heeft een oorzaak van het verlies',
    bustReversalNote:
        'een herstel door de firm heeft een notitie nodig met de reden waarom de firm het account heeft hersteld',
    decisionWithoutSnapshot:
        'een beslissing heeft een snapshot van hetzelfde account in deze inzending nodig',
    effectsWithoutMoveLive:
        'alleen als een account live gaat kun je gevolgen voor andere accounts bevestigen',
    netAboveGross: 'het nettobedrag kan niet hoger zijn dan het brutobedrag',
    noFirm: 'kies een firm uit de lijst of een van je eigen firms',
    onlySentLiveHasDate:
        'alleen een firm die je live heeft gezet heeft een datum daarvoor',
    paidBeforeApproved:
        'een payout kan niet zijn uitbetaald voordat die is goedgekeurd',
    paidBeforeRequested:
        'een payout kan niet zijn uitbetaald voordat die is aangevraagd',
    paidDateMissing: 'een uitbetaalde payout heeft een betaaldatum nodig',
    paidDateWithoutPaid: 'alleen een uitbetaalde payout heeft een betaaldatum',
    rangeReversed: 'de periode eindigt voordat die begint',
    rangeTooLong: 'de periode is langer dan {years} jaar',
    reasonMissing: 'een gepauzeerde of gestopte firm heeft een reden nodig',
    reasonWhileActive:
        'een actieve firm heeft geen reden voor een pauze of stop',
    reviewEntryBeforeReview:
        'een invoer van de review kan geen datum van voor de review hebben',
    scenarioInvalid: 'Dit scenario kan niet worden opgeslagen: {problems}.',
    scenarioNameTwice:
        'elke scenarionaam mag maar één keer in een import staan',
    sentLiveAfterStatus:
        'de datum waarop je live bent gezet kan niet na de begindatum van deze status liggen',
    sentLiveDateMissing:
        'een firm die is gestopt omdat die je live heeft gezet, heeft de datum daarvan nodig',
    snapshotTwice: 'een batch bevat maar één snapshot per account en datum',
    snapshotTwiceInReview:
        'een weekreview bevat maximaal één snapshot per account',
};
