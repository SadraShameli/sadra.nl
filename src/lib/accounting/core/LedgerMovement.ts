import { z } from 'zod';

export enum LedgerMovementCategory {
    Cash = 'cash',
    Other = 'other',
    ProfitLoss = 'profit-loss',
    Vat = 'vat',
}

export const ledgerMovementSchema = z.object({
    balance: z.number(),
    category: z.enum(LedgerMovementCategory),
    code: z.string().min(1),
});

export type LedgerMovement = z.infer<typeof ledgerMovementSchema>;
