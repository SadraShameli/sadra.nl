import type { ExternalId } from '~/lib/accounting/core/ids';
import type { CurrencyCode } from '~/lib/accounting/core/types';

export const RUN_SORT_KEYS = [
    'accountingCredentialId',
    'bookingsCount',
    'createdAt',
    'inEur',
    'outEur',
    'resultEur',
    'startDate',
    'status',
    'unknownsCount',
] as const;

export const RUN_STATUSES = [
    'planned',
    'posting',
    'posted',
    'partial',
    'failed',
] as const;

export const INTERRUPTED_STATUS = 'interrupted';

export const RUN_LIST_STATUSES = [...RUN_STATUSES, INTERRUPTED_STATUS] as const;

export const SORT_DIRECTIONS = ['asc', 'desc'] as const;
export interface RunFailure {
    error: string;
    errorText?: string;
}

export type RunListStatus = (typeof RUN_LIST_STATUSES)[number];

export interface RunOutcome extends Partial<RunFailure> {
    externalId?: ExternalId;
    mayBePosted?: true;
    status: 'failed' | 'posted';
    uncertainAt?: string;
}

export type RunSortKey = (typeof RUN_SORT_KEYS)[number];

export type RunStatus = (typeof RUN_STATUSES)[number];

export interface RunSummary {
    bookingsCount: number;
    errorText?: string;
    failedSourceIds?: string[];
    missingBankCurrencies: CurrencyCode[];
    skippedCurrency: number;
    skippedNoBank: number;
    sourceIds?: string[];
    totalEur: number;
    unknownsCount: number;
}

export type SortDirection = (typeof SORT_DIRECTIONS)[number];

export interface UnreadTransactions {
    readonly failedSources: number;
    readonly skippedNoBank: number;
    readonly unknownNames: number;
}
