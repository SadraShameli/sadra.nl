import type {
    quotaErrorMessages,
    recordErrorMessages,
    recordNotFoundErrorMessages,
    storedRecordErrorMessages,
} from '~/lib/i18n/messages/en/errors/propAccounts/records';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchQuotaErrorMessages: Translated<typeof quotaErrorMessages> = {
    accounts: 'Je kunt hoogstens {limit, number} accounts bewaren',
    'bankroll-transfers':
        'Je kunt hoogstens {limit, number} stortingen en opnames bewaren',
    'copy-groups': 'Je kunt hoogstens {limit, number} copy groups bewaren',
    decisions: 'Je kunt hoogstens {limit, number} risicobeslissingen bewaren',
    events: 'Je kunt hoogstens {limit, number} gebeurtenissen bewaren',
    'external-firms': 'Je kunt hoogstens {limit, number} eigen firms bewaren',
    fees: 'Je kunt hoogstens {limit, number} kosten bewaren',
    'firm-engagements':
        'Je kunt hoogstens {limit, number} statussen van firms bewaren',
    'firm-statements':
        'Je kunt hoogstens {limit, number} totalen van firms bewaren',
    payouts: 'Je kunt hoogstens {limit, number} payouts bewaren',
    rounds: 'Je kunt hoogstens {limit, number} rondes bewaren',
    scenarios: 'Je kunt hoogstens {limit, number} scenario’s bewaren',
    snapshots: 'Je kunt hoogstens {limit, number} saldo’s bewaren',
    violations: 'Je kunt hoogstens {limit, number} regelovertredingen bewaren',
};

export const dutchRecordErrorMessages: Translated<typeof recordErrorMessages> =
    {
        account: 'account',
        'account event': 'gebeurtenis',
        'bankroll transfer': 'storting of opname',
        'copy group': 'copy group',
        'external firm': 'firm',
        fee: 'kosten',
        'firm statement': 'totaal van een firm',
        'firm status': 'status van een firm',
        payout: 'payout',
        round: 'ronde',
        rulebook: 'regelboek',
        'rule violation': 'regelovertreding',
        'saved scenario': 'scenario',
        'sizing decision': 'risicobeslissing',
        snapshot: 'saldo',
    };

export const dutchRecordNotFoundErrorMessages: Translated<
    typeof recordNotFoundErrorMessages
> = {
    account: 'Dit account is niet gevonden. Herlaad de pagina.',
    'account event': 'Deze gebeurtenis is niet gevonden. Herlaad de pagina.',
    'bankroll transfer':
        'Deze storting of opname is niet gevonden. Herlaad de pagina.',
    'copy group': 'Deze copy group is niet gevonden. Herlaad de pagina.',
    'external firm': 'Deze firm is niet gevonden. Herlaad de pagina.',
    fee: 'Deze kosten zijn niet gevonden. Herlaad de pagina.',
    'firm statement':
        'Dit totaal van een firm is niet gevonden. Herlaad de pagina.',
    'firm status':
        'Deze status van een firm is niet gevonden. Herlaad de pagina.',
    payout: 'Deze payout is niet gevonden. Herlaad de pagina.',
    round: 'Deze ronde is niet gevonden. Herlaad de pagina.',
    rulebook: 'Dit regelboek is niet gevonden. Herlaad de pagina.',
    'rule violation':
        'Deze regelovertreding is niet gevonden. Herlaad de pagina.',
    'saved scenario': 'Dit scenario is niet gevonden. Herlaad de pagina.',
    'sizing decision':
        'Deze risicobeslissing is niet gevonden. Herlaad de pagina.',
    snapshot: 'Dit saldo is niet gevonden. Herlaad de pagina.',
};

export const dutchStoredRecordErrorMessages: Translated<
    typeof storedRecordErrorMessages
> = {
    corruptTags: 'de tags zijn niet te lezen',
    invalid:
        'Je opgeslagen gegevens ({record}) kloppen niet: {problems}. {remedy}',
    invalidLabeled:
        'Je opgeslagen gegevens ({record} “{label}”) kloppen niet: {problems}. {remedy}',
    listTooLarge:
        'Er zijn meer dan {limit, number} items om te tonen ({record}). Verwijder er een paar',
    listTooLargeEvents:
        'Er zijn meer dan {limit, number} gebeurtenissen. Kies een kortere periode of één account',
    remedyAccount:
        'Stuur me een bericht om het te herstellen; er gaat niets verloren',
    remedyEvent:
        'Je hoeft niets te doen: de gebeurtenis telt nog mee, alleen de notitie en details worden niet getoond',
    remedyReenter:
        'Verwijder het ({record}) en vul het opnieuw in, of stuur me een bericht',
    remedyRulebook:
        'Sla het regelboek opnieuw op of ga terug naar de standaardregels',
    unreadable:
        'Je opgeslagen gegevens ({record}) zijn niet te lezen. {remedy}',
    unreadableLabeled:
        'Je opgeslagen gegevens ({record} “{label}”) zijn niet te lezen. {remedy}',
};
