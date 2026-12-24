import { compareText } from './IsoDate';
import { PayoutStatus } from './PayoutStatus';
import { sumUsdCents, type UsdCents } from './UsdCents';

export interface PayoutDebitFields {
    readonly approvedOn: null | string;
    readonly grossCents: UsdCents;
    readonly requestedOn: string;
    readonly status: PayoutStatus;
}

export function payoutDebitedOn(payout: PayoutDebitFields): null | string {
    switch (payout.status) {
        case PayoutStatus.Cancelled:
        case PayoutStatus.Denied: {
            return null;
        }
        case PayoutStatus.Paid:
        case PayoutStatus.Requested: {
            return payout.approvedOn ?? payout.requestedOn;
        }
    }
}

export function payoutsDebitedBetween<TPayout extends PayoutDebitFields>(
    payouts: readonly TPayout[],
    after: string,
    through: string,
): readonly TPayout[] {
    return payouts.filter((payout) => {
        const debitedOn = payoutDebitedOn(payout);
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
): UsdCents {
    return sumUsdCents(
        payoutsDebitedBetween(payouts, after, through).map(
            (payout) => payout.grossCents,
        ),
    );
}
