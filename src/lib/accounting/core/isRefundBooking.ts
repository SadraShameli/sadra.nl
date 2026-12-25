import type { Booking } from '~/lib/accounting/core/types';

export function isRefundBooking({
    direction,
    isRefund,
}: Pick<Booking, 'direction' | 'isRefund'>): boolean {
    return direction === 'IN' && isRefund === true;
}
