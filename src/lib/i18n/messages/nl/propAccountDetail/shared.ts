import { type accountDetailSharedMessages } from '~/lib/i18n/messages/en/propAccountDetail/shared';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailSharedMessages: Translated<
    typeof accountDetailSharedMessages
> = {
    accountAction: {
        'enter-snapshot': 'Voer het saldo van vandaag in',
        'not-modeled': 'Niet gemodelleerd voor dit account',
        'request-payout': 'Payout aanvragen',
        retire: 'Stop met dit account',
        'stop-for-today': 'Stop voor vandaag',
        suspended: 'Opgeschort: geen sizing tot het account weer Actief is',
        trade: 'Trade op de gedocumenteerde rung',
    },
    accountStatus: {
        active: 'Actief',
        busted: 'Verloren',
        closed: 'Gesloten',
        concluded: 'Afgerond',
        suspended: 'Opgeschort',
    },
    enterBalances: 'Saldo’s invoeren',
    grossOnlyPayouts:
        '{count, plural, one {{count, number} uitbetaalde payout heeft} other {{count, number} uitbetaalde payouts hebben}} geen nettobedrag, dus het brutobedrag telt als ontvangen.',
    leftOut: 'Weggelaten: {reason}',
    notice: {
        engagements: {
            consequence: 'Elke firm telt als actief tot ze zijn geladen.',
            title: 'De statussen van je firms konden niet worden geladen',
        },
        journal: {
            consequence:
                'De check om op te schalen rekent met nul trades tot je journal is geladen.',
            title: 'Je journal kon niet worden geladen',
        },
        rulebookConsequence:
            'Deze pagina gebruikt de standaarddrempels in plaats van die van jou tot het is geladen.',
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
                'Het aantal payouts van de firm kon niet worden geladen',
            firms: 'Je firms konden niet worden geladen',
            'rebuy-lag':
                'De wachttijd bij opnieuw kopen kon niet worden gemeten',
            rulebook: 'Je regelboek kon niet worden geladen',
            values: 'De waarden konden niet worden berekend',
        },
        unlistedFirmsConsequence:
            'Je eigen firms staan als "Firm niet in de lijst" tot ze zijn geladen.',
    },
    requestFailed: 'Het verzoek is mislukt.',
    requirement: {
        oneOf: 'dit of het alternatief',
        optional: 'optioneel',
        required: 'verplicht',
    },
    skeleton: {
        account: 'Account laden',
        accountForm: 'Accountformulier laden',
        accountState: 'Accountstand',
        adherence: 'Naleving',
        deviations: 'Afwijkingen van de skill',
        firmRoster: 'Je firms',
        firms: 'Je firms laden',
        generic: 'Laden',
        nextRound: 'Volgende ronde',
        nextSlot: 'Volgende plek laden',
        notRankable: 'Niet te rangschikken',
        overview: 'Je overzicht laden',
        planRules: 'Planregels',
        ranked: 'Gerangschikt',
        review: 'Weekreview laden',
        rounds: 'Je rondes laden',
        rulebook: 'Je regelboek laden',
        scaleGate: 'Opschalen',
        snapshotHistory: 'Snapshotgeschiedenis',
        yourRounds: 'Je rondes',
    },
};
