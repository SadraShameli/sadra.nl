import { PayoutDebitDay } from '~/lib/prop-calculator/firms';

import { compareText } from './IsoDate';
import { PayoutStatus } from './PayoutStatus';
import { sumUsdCents, type UsdCents } from './UsdCents';

export interface PayoutDebitFields {
    readonly approvedOn: null | string;
    readonly grossCents: UsdCents;
    readonly requestedOn: string;
    readonly status: PayoutStatus;
}

export function isPayoutDebited(status: PayoutStatus): boolean {
    switch (status) {
        case PayoutStatus.Cancelled:
        case PayoutStatus.Denied: {
            return false;
        }
        case PayoutStatus.Paid:
        case PayoutStatus.Requested: {
            return true;
        }
    }
}

export function payoutDebitedOn(
    payout: PayoutDebitFields,
    debitDay: PayoutDebitDay,
): null | string {
    if (!isPayoutDebited(payout.status)) return null;
    switch (debitDay) {
        case PayoutDebitDay.Approval: {
            return payout.approvedOn ?? payout.requestedOn;
        }
        case PayoutDebitDay.Request: {
            return payout.requestedOn;
        }
    }
}

export function payoutsDebitedBetween<TPayout extends PayoutDebitFields>(
    payouts: readonly TPayout[],
    after: string,
    through: string,
    debitDay: PayoutDebitDay,
): readonly TPayout[] {
    return payouts.filter((payout) => {
        const debitedOn = payoutDebitedOn(payout, debitDay);
        return (
            debitedOn !== null &&
            compareText(debitedOn, after) > 0 &&
            compareText(debitedOn, through) <= 0
        );
    });
}

export function payoutsDebitedGrossBetween(
    payouts: readonly PayoutDebitFields[],
    after: string,
    through: string,
    debitDay: PayoutDebitDay,
): UsdCents {
    return sumUsdCents(
        payoutsDebitedBetween(payouts, after, through, debitDay).map(
            (payout) => payout.grossCents,
        ),
    );
}
