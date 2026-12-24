import type { AccountingRun } from '~/lib/accounting/runs/repo';
import type { RunFailure, RunOutcome } from '~/lib/accounting/runs/types';

export function memoryRunRepo(store: { run: unknown }) {
    const read = () => store.run as AccountingRun;
    const write = (fields: Partial<AccountingRun>) => {
        store.run = { ...read(), ...fields, updatedAt: new Date() };
    };
    return {
        claimForPosting: () => {
            if (read().status === 'posting') return Promise.resolve(null);
            write({ errorMessage: null, status: 'posting' });
            return Promise.resolve(read());
        },
        finishPosting: (
            _id: string,
            _userId: string,
            outcomes: Record<string, RunOutcome>,
            failure: null | RunFailure = null,
        ) => {
            const { summary } = read();
            const merged = { ...read().outcomes, ...outcomes };
            const posted = read().bookings.filter(
                ({ txnId }) => merged[txnId]?.status === 'posted',
            );
            const unfinished = posted.length > 0 ? 'partial' : 'failed';
            write({
                errorMessage: failure?.error ?? null,
                outcomes: merged,
                status:
                    posted.length === read().bookings.length
                        ? 'posted'
                        : unfinished,
                summary: summary && {
                    ...summary,
                    errorText: failure?.errorText,
                },
            });
            return Promise.resolve();
        },
        get: () => Promise.resolve(read()),
        recordOutcome: (
            _id: string,
            _userId: string,
            txnId: string,
            outcome: RunOutcome,
        ) => {
            write({ outcomes: { ...read().outcomes, [txnId]: outcome } });
            return Promise.resolve();
        },
    };
}
