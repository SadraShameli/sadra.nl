import { type DatedCharge } from '~/lib/prop-calculator/core/DatedCharge';

export class DatedChargeCursor {
    private index = 0;
    private paid = 0;

    constructor(private readonly charges: readonly DatedCharge[]) {}

    paidThrough(day: number): number {
        for (
            let charge = this.charges[this.index];
            charge !== undefined && charge.dayOffset <= day;
            charge = this.charges[this.index]
        ) {
            this.paid += charge.fee;
            this.index += 1;
        }
        return this.paid;
    }
}
