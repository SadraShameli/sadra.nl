import type {
    accountSchemaErrorMessages,
    entryErrorMessages,
    recordSchemaErrorMessages,
} from '~/lib/i18n/messages/en/errors/propAccounts/schema';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountSchemaErrorMessages: Translated<
    typeof accountSchemaErrorMessages
> = {
    control: 'mag geen verborgen tekens bevatten',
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
    noteCharacters: 'mag geen verborgen tekens bevatten',
    replacesItself: 'een account kan zichzelf niet vervangen',
    singleLine: 'moet één regel zijn, zonder verborgen tekens',
    tagProblem: 'Tag “{tag}” {problem}',
    tagsInvalid: 'Deze tags kunnen niet worden opgeslagen',
    tooLong: 'mag maximaal {max} tekens lang zijn',
    tooManyTags: 'mag maximaal {max} tags hebben',
};

export const dutchEntryErrorMessages: Translated<typeof entryErrorMessages> = {
    count: 'Vul een heel getal van 0 of meer in',
    money: 'Vul een bedrag met hoogstens 2 decimalen in, zoals 51200,50',
    moneyOutOfRange: 'Dit bedrag is te groot',
};

export const dutchRecordSchemaErrorMessages: Translated<
    typeof recordSchemaErrorMessages
> = {
    affectedAccountTwice: 'bevestig elk account maar één keer',
    affectsItself:
        'het account dat live gaat kan niet een van de betrokken accounts zijn',
    approvedBeforeRequested:
        'een payout kan niet zijn goedgekeurd voordat die is aangevraagd',
    bothFirms:
        'kies een firm uit de lijst of een van je eigen firms, niet allebei',
    bustCauseWithoutBust:
        'alleen een verloren account heeft een oorzaak van het verlies',
    bustReversalNote:
        'schrijf in de notitie waarom de firm het account heeft hersteld',
    decisionWithoutSnapshot:
        'vul ook een saldo voor dit account in, want de keuze van het risico heeft dat nodig',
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
    paidDateMissing: 'kies de datum waarop de payout is uitbetaald',
    paidDateWithoutPaid: 'alleen een uitbetaalde payout heeft een betaaldatum',
    rangeReversed: 'de periode eindigt voordat die begint',
    rangeTooLong: 'de periode is langer dan {years} jaar',
    reasonMissing: 'kies waarom je met deze firm bent gepauzeerd of gestopt',
    reasonWhileActive:
        'een actieve firm heeft geen reden voor een pauze of stop',
    reviewEntryBeforeReview: 'kies een datum op of na de datum van de review',
    scenarioInvalid: 'Dit scenario kan niet worden opgeslagen: {problems}.',
    scenarioNameTwice: 'elk scenario heeft een eigen naam nodig',
    sentLiveAfterStatus:
        'de datum waarop de firm je live zette kan niet na de begindatum van deze status liggen',
    sentLiveDateMissing: 'kies de datum waarop de firm je live zette',
    snapshotTwice:
        'er is meer dan één saldo voor hetzelfde account en dezelfde datum',
    snapshotTwiceInReview: 'een weekreview heeft één saldo per account',
};
