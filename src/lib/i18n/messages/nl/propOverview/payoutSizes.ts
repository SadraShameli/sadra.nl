import { type propOverviewPayoutSizesMessages } from '~/lib/i18n/messages/en/propOverview/payoutSizes';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewPayoutSizesMessages: Translated<
    typeof propOverviewPayoutSizesMessages
> = {
    balance: {
        'above-cushion': 'Boven de behouden cushion',
        'low-balance': 'Laag saldo bij de payout',
        'no-snapshot': 'Geen snapshot op of voor de payout',
    },
    balanceHeader: 'Saldo bij de payout',
    bucketWidth: 'Breedte per balk {width}',
    byAccountSize: 'Per accountgrootte',
    byBalance: 'Per saldo bij de payout',
    byFirm: 'Per firm',
    byStage: 'Per fase bij de payout',
    count: 'Aantal',
    emptyTitle: 'Nog geen uitbetaalde payout',
    grossOnly:
        '{count, plural, one {{count, number} payout heeft} other {{count, number} payouts hebben}} geen nettobedrag, dus telt het brutobedrag.',
    lowBalance:
        '{count, plural, one {{count, number} payout bracht} other {{count, number} payouts brachten}} het account op het moment van uitbetalen dicht bij de behouden cushion.',
    lowBalanceBasis:
        'De controle op een laag saldo vergelijkt elke payout met de laatste snapshot op of voor de payoutdatum, niet met het saldo op de dag van uitbetalen, dus een payout lang na de laatste eerdere snapshot kan verkeerd worden ingedeeld. Een payout die na die snapshot van het account af ging (op de goedkeuringsdatum, of op de aanvraagdatum als er geen goedkeuring is vastgelegd) gaat eerst voor het brutobedrag van het saldo af; de ondergrens is die uit de snapshot.',
    lowBalanceUnavailable:
        'De controle op een laag saldo tegenover de behouden cushion is nog niet gekoppeld aan een opgeslagen saldo, dus hier wordt nooit een payout gemarkeerd; een schoon resultaat is niet geverifieerd.',
    mean: 'Gemiddelde',
    meanPayout: 'Gemiddelde payout',
    median: 'Mediaan',
    medianPayout: 'Mediaan van de payouts',
    netPayout: 'Netto payout',
    p10: 'p10',
    p90: 'p90',
    quantiles:
        'De mediaan, p10 en p90 zijn steekproefkwantielen over {count, plural, one {{count, number} payout} other {{count, number} payouts}}; anders dan het gemiddelde hierboven hebben ze geen betrouwbaarheidsinterval.',
    stageHeader: 'Fase bij de payout',
};
