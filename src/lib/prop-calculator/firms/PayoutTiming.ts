import { FirmId, type Plan } from '~/lib/prop-calculator/core';

export enum PayoutDebitDay {
    Approval = 'approval',
    Request = 'request',
}

export interface PayoutTiming {
    readonly businessDays: number;
    readonly debitDay: PayoutDebitDay;
    readonly note: string;
    readonly source: null | string;
}

const NOT_WRITTEN: PayoutTiming = {
    businessDays: 0,
    debitDay: PayoutDebitDay.Approval,
    note: 'no time from request to money was found in the rules read on 2026-12-23, so the money counts on the day of the request',
    source: null,
};

const PAYOUT_TIMING: Readonly<Record<FirmId, PayoutTiming>> = {
    [FirmId.AlphaFutures]: NOT_WRITTEN,
    [FirmId.Apex]: NOT_WRITTEN,
    [FirmId.E8Futures]: NOT_WRITTEN,
    [FirmId.E8Markets]: NOT_WRITTEN,
    [FirmId.Ftmo]: NOT_WRITTEN,
    [FirmId.FtmoFutures]: {
        businessDays: 0,
        debitDay: PayoutDebitDay.Request,
        note: 'the firm gives no time, only that a payout is subject to approval; the amount leaves the balance when the request is submitted (read again 2026-12-24)',
        source: 'https://ftmo.com/en/futures/faq/how-do-i-withdraw-my-payout-from-a-sim-funded-account/',
    },
    [FirmId.FundedNext]: NOT_WRITTEN,
    [FirmId.Lucid]: {
        businessDays: 2,
        debitDay: PayoutDebitDay.Approval,
        note: '2 business days after approval; the time of the approval itself is not written',
        source: 'https://support.lucidtrading.com/en/articles/12945796-lucidflex-payouts',
    },
    [FirmId.Mffu]: {
        businessDays: 0,
        debitDay: PayoutDebitDay.Approval,
        note: 'most payouts are approved at once; a manual review takes 6 to 12 business hours',
        source: 'https://help.myfundedfutures.com/en/articles/13745661-payout-policy-overview-best-and-fastest-prop-firm-payouts',
    },
    [FirmId.TopStep]: NOT_WRITTEN,
    [FirmId.Tpt]: NOT_WRITTEN,
    [FirmId.Tradeify]: {
        businessDays: 2,
        debitDay: PayoutDebitDay.Approval,
        note: '24 to 48 hours after approval; the longer one is used',
        source: 'https://tradeify.co/funded-trader-agreement',
    },
    [FirmId.Vest]: NOT_WRITTEN,
};

export function payoutDebitDayOf(firmId: null | string): PayoutDebitDay {
    const known = Object.values(FirmId).find((id) => id === firmId);
    return known === undefined
        ? PayoutDebitDay.Approval
        : PAYOUT_TIMING[known].debitDay;
}

export function payoutTimingOf(plan: Plan): PayoutTiming {
    return PAYOUT_TIMING[plan.id.firm];
}
