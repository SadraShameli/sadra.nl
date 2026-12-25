import { type accountDetailSharedMessages } from '~/lib/i18n/messages/en/propAccountDetail/shared';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailSharedMessages: Translated<
    typeof accountDetailSharedMessages
> = {
    accountAction: {
        'enter-snapshot': 'Vul het saldo van vandaag in',
        'not-modeled': 'Geen advies',
        'request-payout': 'Payout aanvragen',
        retire: 'Stop met dit account',
        'stop-for-today': 'Stop voor vandaag',
        suspended: 'Geen advies zolang het is opgeschort',
        trade: 'Handel volgens je regels',
    },
    accountStatus: {
        active: 'Actief',
        busted: 'Verloren',
        closed: 'Gesloten',
        concluded: 'Afgerond',
        suspended: 'Opgeschort',
    },
    enterBalances: 'Saldo’s invullen',
    grossOnlyPayouts:
        '{count, plural, one {{count, number} payout telt} other {{count, number} payouts tellen}} bruto mee.',
    leftOut: 'Niet berekend: {reason}',
    notice: {
        engagements: {
            consequence: 'Tot dan telt elke firm als actief.',
            title: 'Je firms konden niet worden geladen',
        },
        journal: {
            consequence:
                'Tot dan tellen je trades niet mee voor grotere accounts.',
            title: 'Je journal kon niet worden geladen',
        },
        rulebookConsequence: 'Tot dan gelden de standaardregels.',
        someFailed: {
            item: '{title}: {reason}',
            title: 'Een deel van je gegevens kon niet worden geladen',
            titleWithReason:
                'Een deel van je gegevens kon niet worden geladen: {reason}',
        },
        title: {
            account: 'Het account kon niet worden geladen',
            accounts: 'De accounts konden niet worden geladen',
            'firm-payout-count':
                'Het aantal payouts bij de firm kon niet worden geladen',
            firms: 'Je firms konden niet worden geladen',
            'rebuy-lag':
                'De dagen tot een nieuwe koop konden niet worden berekend',
            rulebook: 'Je regelboek kon niet worden geladen',
            values: 'De waarden konden niet worden berekend',
        },
        unlistedFirmsConsequence:
            'Tot dan staan je eigen firms als “Andere firm”.',
    },
    requestFailed: 'Dat is niet gelukt. Probeer het opnieuw.',
    requirement: {
        oneOf: 'dit of het andere',
        optional: 'optioneel',
        required: 'verplicht',
    },
};
