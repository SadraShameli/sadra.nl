import { type propOverviewPayoutSizesMessages } from '~/lib/i18n/messages/en/propOverview/payoutSizes';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewPayoutSizesMessages: Translated<
    typeof propOverviewPayoutSizesMessages
> = {
    balance: {
        'above-cushion': 'Genoeg over',
        'low-balance': 'Weinig over',
        'no-snapshot': 'Saldo niet bekend',
    },
    balanceHeader: 'Over na de payout',
    byAccountSize: 'Per accountgrootte',
    byBalance: 'Naar wat er overbleef',
    byFirm: 'Per firm',
    byStage: 'Per fase',
    copiesMerged:
        'Payouts van gekopieerde accounts tellen één keer mee, met hun gemiddelde, omdat het dezelfde trades zijn. Het gemiddelde is dus niet het totaal gedeeld door het aantal payouts.',
    count: 'Aantal',
    counted:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}}{copies, select, merged {, kopieën één keer geteld} other {}}',
    emptyTitle: 'Nog geen payouts',
    grossOnly:
        '{count, plural, one {{count, number} payout telt} other {{count, number} payouts tellen}} bruto mee.',
    lowBalance:
        '{count, plural, one {{count, number} payout liet} other {{count, number} payouts lieten}} weinig in het account over.',
    lowBalanceBasis:
        'Dit gebruikt het laatste saldo voor elke payout, dus het kan niet kloppen als dat saldo oud is.',
    lowBalanceUnavailable:
        'Nog niet gecontroleerd of er genoeg in het account overbleef.',
    mean: 'Gemiddelde',
    meanPayout: 'Gemiddelde payout',
    meanRange:
        'Je gemiddelde payout op lange termijn ligt waarschijnlijk tussen {lower} en {upper} (95% zekerheid).',
    median: 'Midden',
    medianPayout: 'Middelste payout',
    netPayout: 'Payout',
    p10: 'Laag (1 op 10 is lager)',
    p90: 'Hoog (1 op 10 is hoger)',
    quantiles:
        'Op basis van {count, plural, one {{count, number} payout} other {{count, number} payouts}}.',
    stageHeader: 'Fase',
};
