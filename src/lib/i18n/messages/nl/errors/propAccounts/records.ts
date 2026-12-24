import type {
    quotaErrorMessages,
    recordErrorMessages,
    recordNotFoundErrorMessages,
    storedRecordErrorMessages,
} from '~/lib/i18n/messages/en/errors/propAccounts/records';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchQuotaErrorMessages: Translated<typeof quotaErrorMessages> = {
    accounts: 'Je kunt maximaal {limit} accounts bewaren',
    'bankroll-transfers':
        'Je kunt maximaal {limit} bankrolloverboekingen bewaren',
    'copy-groups': 'Je kunt maximaal {limit} copy groups bewaren',
    decisions: 'Je kunt maximaal {limit} sizingbeslissingen bewaren',
    events: 'Je kunt maximaal {limit} accountgebeurtenissen bewaren',
    'external-firms': 'Je kunt maximaal {limit} eigen firms bewaren',
    fees: 'Je kunt maximaal {limit} kostenposten bewaren',
    'firm-engagements': 'Je kunt maximaal {limit} firmstatussen bewaren',
    'firm-statements': 'Je kunt maximaal {limit} overzichten van firms bewaren',
    payouts: 'Je kunt maximaal {limit} payouts bewaren',
    rounds: 'Je kunt maximaal {limit} rondes bewaren',
    scenarios: 'Je kunt maximaal {limit} opgeslagen scenario’s bewaren',
    snapshots: 'Je kunt maximaal {limit} snapshots van je saldo bewaren',
    violations: 'Je kunt maximaal {limit} regelovertredingen bewaren',
};

export const dutchRecordErrorMessages: Translated<typeof recordErrorMessages> =
    {
        account: 'account',
        'account event': 'accountgebeurtenis',
        'bankroll transfer': 'bankrolloverboeking',
        'copy group': 'copy group',
        'external firm': 'eigen firm',
        fee: 'kostenpost',
        'firm statement': 'overzicht van een firm',
        'firm status': 'firmstatus',
        payout: 'payout',
        round: 'ronde',
        rulebook: 'regelboek',
        'rule violation': 'regelovertreding',
        'saved scenario': 'opgeslagen scenario',
        'sizing decision': 'sizingbeslissing',
        snapshot: 'snapshot',
    };

export const dutchRecordNotFoundErrorMessages: Translated<
    typeof recordNotFoundErrorMessages
> = {
    account: 'Account niet gevonden',
    'account event': 'Accountgebeurtenis niet gevonden',
    'bankroll transfer': 'Bankrolloverboeking niet gevonden',
    'copy group': 'Copy group niet gevonden',
    'external firm': 'Eigen firm niet gevonden',
    fee: 'Kostenpost niet gevonden',
    'firm statement': 'Overzicht van een firm niet gevonden',
    'firm status': 'Firmstatus niet gevonden',
    payout: 'Payout niet gevonden',
    round: 'Ronde niet gevonden',
    rulebook: 'Regelboek niet gevonden',
    'rule violation': 'Regelovertreding niet gevonden',
    'saved scenario': 'Opgeslagen scenario niet gevonden',
    'sizing decision': 'Sizingbeslissing niet gevonden',
    snapshot: 'Snapshot niet gevonden',
};

export const dutchStoredRecordErrorMessages: Translated<
    typeof storedRecordErrorMessages
> = {
    corruptTags: 'de opgeslagen tags zijn geen lijst met teksten',
    invalid:
        'Opgeslagen gegevens van het type {record} zijn ongeldig: {problems}. {remedy}',
    invalidLabeled:
        'Opgeslagen gegevens van het type {record} ("{label}") zijn ongeldig: {problems}. {remedy}',
    listTooLarge:
        'Meer dan {limit} rijen van het type {record} gevonden; verwijder een aantal items van het type {record} om weer onder de limiet te komen',
    listTooLargeEvents:
        'Meer dan {limit} accountgebeurtenissen gevonden; kies een kortere periode of één account',
    remedyAccount:
        'Vraag de site-eigenaar om de opgeslagen gegevens te herstellen; daarbij gaat niets verloren',
    remedyEvent:
        'Je hoeft niets te doen: de gebeurtenis telt nog steeds mee, en de notitie en details van de wijziging zijn weggelaten en gemeld',
    remedyReenter:
        'Verwijder dit item ({record}) en voer het opnieuw in, of neem contact op met de site-eigenaar',
    remedyRulebook:
        'Sla een geldig regelboek op of zet het terug naar de standaardwaarden',
    unreadable:
        'Opgeslagen gegevens van het type {record} zijn ongeldig. {remedy}',
    unreadableLabeled:
        'Opgeslagen gegevens van het type {record} ("{label}") zijn ongeldig. {remedy}',
};
